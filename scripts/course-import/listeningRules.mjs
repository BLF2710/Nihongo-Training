// Validation for the Japanese Listen & answer scripts (docs/curriculum/<level>/listening.cjs, built by
// scripts/import-japanese-listening.mjs). Pure. The kinds and voices equal shared/course/listening.ts (a web test checks).
import { checkReadingQuestion } from "./rules.mjs";

export const LISTENING_KINDS = ["conversation", "announcement", "phone message", "talk", "interview"];
export const SPEAKER_VOICES = ["female", "male"];
const SPEAKERS = [1, 4];
const LINES = [4, 16];
const QUESTIONS = [3, 6];
const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isText = value => typeof value === "string" && value.trim().length > 0;
const inRange = (count, [min, max]) => count >= min && count <= max;

/** The script's id: its unit's id, then "listening" and its key. */
export const listeningIdOf = (unitId, key) => `${unitId}-listening-${key}`;

/** Every problem with one finished script (furigana expanded), as messages that name the script. */
export function listeningErrors(script, unitIds) {
  const errors = [];
  const at = script.id ?? "a listening script";
  if (!unitIds.has(script.unitId)) errors.push(`${at}: its unit ${script.unitId} is not on the site`);
  if (!KEY.test(script.id?.split("-listening-")[1] ?? "")) errors.push(`${at}: the key must be kebab-case`);
  for (const field of ["title", "setting", "summary"]) if (!isText(script[field])) errors.push(`${at}: ${field} is required`);
  if (!LISTENING_KINDS.includes(script.kind)) errors.push(`${at}: kind must be one of ${LISTENING_KINDS.join(", ")}`);
  const speakers = Array.isArray(script.speakers) ? script.speakers : [];
  const names = new Set(speakers.map(speaker => speaker.name));
  if (!inRange(speakers.length, SPEAKERS) || names.size !== speakers.length) errors.push(`${at}: needs ${SPEAKERS.join("–")} speakers with different names`);
  for (const speaker of speakers) if (!isText(speaker.name) || !SPEAKER_VOICES.includes(speaker.voice)) errors.push(`${at}: speaker "${speaker.name}" needs a name and a voice of ${SPEAKER_VOICES.join(", ")}`);
  const lines = Array.isArray(script.lines) ? script.lines : [];
  if (!inRange(lines.length, LINES)) errors.push(`${at}: needs ${LINES.join("–")} lines, found ${lines.length}`);
  lines.forEach((line, index) => {
    if (!names.has(line.speaker)) errors.push(`${at}: line ${index + 1} is said by "${line.speaker}", who isn't a speaker`);
    if (!isText(line.text) || !isText(line.en)) errors.push(`${at}: line ${index + 1} needs Japanese and English`);
  });
  const used = new Set(lines.map(line => line.speaker));
  for (const name of names) if (!used.has(name)) errors.push(`${at}: speaker "${name}" never speaks`);
  const questions = Array.isArray(script.questions) ? script.questions : [];
  if (!inRange(questions.length, QUESTIONS)) errors.push(`${at}: needs ${QUESTIONS.join("–")} questions, found ${questions.length}`);
  const text = lines.map(line => line.text).join("\n");
  questions.forEach((question, index) => {
    if (question?.type === "evidence") { errors.push(`${at}: question ${index + 1}: "find the sentence" can't be asked of something heard`); return; }
    checkReadingQuestion(question, `${at}: question ${index + 1}`, text, errors);
  });
  return errors;
}
