import Anthropic from "@anthropic-ai/sdk";
import { HttpError } from "../utils/http-error";
import type { AssistantCourse } from "./assistant-courses";

// The study assistant answers through a provider. The rest of the app only knows this interface,
// so another model or service can be added by writing one more provider. What each course needs (the tutor's brief,
// the lesson search) comes with the context (assistant-courses.ts).
export type AssistantTurn = { role: "user" | "assistant"; content: string };
export type AssistantContext = { learnerName: string; level: string; course: AssistantCourse };
export type AssistantProvider = {
  id: "claude" | "course-helper";
  /** Shown to learners, so they know whether they are talking to an AI. */
  label: string;
  reply(history: AssistantTurn[], context: AssistantContext): Promise<string>;
};

// ---- Claude (used when the server has Anthropic credentials)

const CLAUDE_MODEL = process.env.ASSISTANT_MODEL || "claude-opus-5-5";

let client: Anthropic | null = null;

export const claudeProvider: AssistantProvider = {
  id: "claude",
  label: "AI tutor (Claude)",
  async reply(history, context) {
    client ??= new Anthropic({ timeout: 60_000, maxRetries: 2 });
    try {
      // Opus 5.5 thinks adaptively; low effort keeps chat replies quick. If the model declines a request,
      // the server-side fallback lets another model try before a refusal is returned.
      const response = await client.beta.messages.create({
        model: CLAUDE_MODEL,
        max_tokens: 4000,
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        output_config: { effort: "low" },
        system: context.course.systemPrompt(context.learnerName, context.level),
        messages: history.map(turn => ({ role: turn.role, content: turn.content })),
      });
      if (response.stop_reason === "refusal") return context.course.refusal;
      const text = response.content.flatMap(block => block.type === "text" ? [block.text] : []).join("\n").trim();
      if (!text) throw new HttpError(503, "The study assistant didn't answer. Please try again.");
      return text;
    } catch (error) {
      if (error instanceof HttpError) throw error;
      if (error instanceof Anthropic.RateLimitError) throw new HttpError(503, "The study assistant is busy right now. Please try again in a minute.");
      if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
        console.error("Study assistant: the server's Anthropic credentials were refused", error.status);
        throw new HttpError(503, "The study assistant is not available at the moment.");
      }
      if (error instanceof Anthropic.APIError) {
        // 5xx (including 529 overloaded) and connection problems are temporary; the SDK has already retried.
        console.error("Study assistant request failed", error.status, error.message);
        throw new HttpError(503, "The study assistant is unavailable right now. Please try again shortly.");
      }
      throw error;
    }
  },
};

// ---- Course helper (works without any AI service: searches the course content)

export const courseHelperProvider: AssistantProvider = {
  id: "course-helper",
  label: "Course helper (searches your lessons)",
  async reply(history, { course }) {
    const question = [...history].reverse().find(turn => turn.role === "user")?.content ?? "";
    const { words, patterns } = course.find(question);
    const unique = (items: string[]) => [...new Set(items)].slice(0, 6);
    if (!words.length && !patterns.length) return course.notFound;
    return [
      "Here is what I found in your course:",
      ...(words.length ? ["", "Words", ...unique(words)] : []),
      ...(patterns.length ? ["", "Grammar", ...unique(patterns)] : []),
    ].join("\n");
  },
};

/**
 * Claude when the server is configured for it (ASSISTANT_PROVIDER=claude, or an ANTHROPIC_API_KEY is set),
 * otherwise the course helper. ASSISTANT_PROVIDER=course forces the course helper.
 */
export function activeProvider(): AssistantProvider {
  const choice = process.env.ASSISTANT_PROVIDER;
  if (choice === "course") return courseHelperProvider;
  if (choice === "claude" || process.env.ANTHROPIC_API_KEY) return claudeProvider;
  return courseHelperProvider;
}
