import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import MessageThread from "../components/MessageThread";
import { apiErrorMessage } from "../api/errors";
import { askAssistant, fetchAssistant, startAssistantChat } from "../api/communication";
import type { AssistantState } from "../api/communication";
import { isCourseLanguage, useStudyLevel } from "../lib/courseLevel";
import type { CourseLanguage } from "../lib/courseLevel";
import { CAST } from "../lib/cast";
import type { SpeakerId } from "../lib/cast";
import { TOWNSFOLK } from "../lib/englishTown/townsfolk";
import { useLanguage } from "../context/LanguageContext";
import { GuideNote, Portrait } from "../components/cast/GuideNote";
import { IslandBoard } from "../components/theme/IslandBoard";
import { useAssistantMessages } from "../i18n/assistant/catalogs";
import { SOCIAL_MESSAGES } from "../i18n/social/catalogs";

const button = "rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm font-bold text-gray-700 hover:border-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-600 disabled:opacity-50";
const ENGLISH_SHEET = "overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm";

/** How each course's assistant looks: who answers, and what the chat is laid out on (the Japanese tea house's board
 *  with Sensei; Morwen's plain sheets on the English isle). */
type AssistantLook = { guide: SpeakerId; guideName: string; sheet: string; Frame: (props: { children: ReactNode }) => ReactNode };
const LOOKS: Readonly<Record<CourseLanguage, AssistantLook>> = {
  japanese: { guide: "sensei", guideName: CAST.sensei.name, sheet: "notice-sheet overflow-hidden",
    Frame: ({ children }) => <IslandBoard island="teahouse" className="flex flex-1 flex-col">{children}</IslandBoard> },
  english: { guide: "mage", guideName: TOWNSFOLK.mage.name, sheet: ENGLISH_SHEET,
    Frame: ({ children }) => <div className="flex flex-1 flex-col">{children}</div> },
};

/** The study assistant of the course being studied: the course helper today, an AI tutor when the server connects one. */
export default function AssistantPage() {
  const { language } = useLanguage();
  const course: CourseLanguage = isCourseLanguage(language) ? language : "japanese";
  // Remounting on a course change opens that course's own chats.
  return <Assistant key={course} course={course} />;
}

function Assistant({ course }: { course: CourseLanguage }) {
  const level = useStudyLevel(course);
  const { text, locale } = useAssistantMessages();
  const words = text.courses[course];
  const look = LOOKS[course];
  const [params, setParams] = useSearchParams();
  const [state, setState] = useState<AssistantState | null>(null);
  const [error, setError] = useState("");
  const asked = useRef(false);

  const load = useCallback((conversationId?: number, signal?: AbortSignal) => fetchAssistant(course, conversationId, signal)
    .then(data => { setState(data); setError(""); })
    .catch(failure => { if (!signal?.aborted) setError(apiErrorMessage(failure, text.loadFailed)); }), [course, text.loadFailed]);
  useEffect(() => { const controller = new AbortController(); void load(undefined, controller.signal); return () => controller.abort(); }, [load]);

  const conversationId = state?.conversationId ?? null;
  const send = useCallback(async (body: string) => {
    try {
      const result = await askAssistant({ body, conversationId, level, course });
      setState(current => current && {
        ...current, conversationId: result.conversationId, messages: [...current.messages, ...result.messages],
        conversations: current.conversations.some(item => item.id === result.conversationId) ? current.conversations
          : [{ id: result.conversationId, title: body.slice(0, 60), lastMessageAt: new Date().toISOString() }, ...current.conversations],
      });
    } catch (failure) { throw new Error(apiErrorMessage(failure, text.answerFailed), { cause: failure }); }
  }, [conversationId, level, course, text.answerFailed]);

  // A question asked from the dashboard arrives as ?q= and is sent once.
  useEffect(() => {
    const question = params.get("q")?.trim();
    if (!state || !question || asked.current) return;
    asked.current = true;
    setParams({}, { replace: true });
    void send(question.slice(0, 1000)).catch(failure => setError(failure.message));
  }, [state, params, setParams, send]);

  const newChat = async () => {
    try { const created = await startAssistantChat(course); setState(current => current && { ...current, conversationId: created.conversationId, messages: [] }); }
    catch (failure) { setError(apiErrorMessage(failure, text.newChatFailed)); }
  };
  const { Frame } = look;

  return <div className="flex min-h-screen flex-col bg-gray-50 text-gray-900"><Navbar />
    <main lang={locale} className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-6 sm:px-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="text-3xl font-black">{text.title}</h1><p className="mt-1 text-gray-600">{words.intro(level)}</p></div>
        {state && <span className={`rounded-full px-3 py-1 text-xs font-bold ${state.provider.ai ? "bg-indigo-100 text-indigo-800" : "bg-gray-100 text-gray-700"}`}>{state.provider.label}</span>}
      </header>
      {error && <p role="alert" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      {!state && !error && <p role="status" className="text-gray-500">{text.loading}</p>}
      {state && <Frame><div className="grid min-h-[34rem] flex-1 gap-5 md:grid-cols-[16rem_1fr]">
        <aside className="hidden flex-col gap-3 md:flex">
          <button className={button} onClick={() => void newChat()}>{text.newChat}</button>
          <section aria-labelledby="earlier-chats" className={`${look.sheet} pt-4`}>
            <h2 id="earlier-chats" className="border-b border-gray-200 px-3 py-2 text-sm font-bold text-gray-600">{text.earlierChats}</h2>
            {!state.conversations.length && <p className="p-3 text-sm text-gray-500">{text.noChats(look.guideName)}</p>}
            <ul>{state.conversations.map(chat => <li key={chat.id}><button onClick={() => void load(chat.id)} aria-current={chat.id === state.conversationId ? "true" : undefined}
              className={`block w-full truncate border-b border-gray-100 px-3 py-2 text-left text-sm hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-emerald-600 ${chat.id === state.conversationId ? "bg-emerald-50 font-bold" : ""}`}>{chat.title}</button></li>)}</ul>
          </section>
          <p className={`${course === "japanese" ? "board-label" : "text-gray-500"} text-xs leading-relaxed`}>{state.provider.ai ? text.aiNote : text.helperNote}</p>
        </aside>
        <section aria-label="Chat" className={`${look.sheet} flex min-h-[30rem] flex-col pt-3`}>
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-2 md:hidden"><span className="text-sm text-gray-500">{state.provider.label}</span><button className={button} onClick={() => void newChat()}>{text.newChatShort}</button></div>
          <MessageThread label={text.chatLabel} messages={state.messages} onSend={send} maxLength={1000} busyLabel={text.thinking} placeholder={words.placeholder} words={SOCIAL_MESSAGES[locale].thread} dateLocale={SOCIAL_MESSAGES[locale].dateLocale} assistantAvatar={<Portrait character={look.guide} size="small" />}
            emptyNote={<div><GuideNote character={look.guide} mood="happy" className="mx-auto max-w-md text-left"><p className="font-semibold">{words.welcome}</p></GuideNote>
              <ul className="mt-4 flex flex-wrap justify-center gap-2">{words.suggestions.map(suggestion => <li key={suggestion}>
                <button onClick={() => void send(suggestion).catch(failure => setError(failure.message))} className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-800 hover:bg-indigo-100 focus-visible:outline-2 focus-visible:outline-emerald-600">{suggestion}</button>
              </li>)}</ul></div>} />
        </section>
      </div></Frame>}
    </main>
  </div>;
}
