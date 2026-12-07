import type { ReactNode } from "react";
import type { GlossaryWord, Reading } from "../../../../shared/course/english/schema.ts";
import { plainReadingText, readingSegments } from "../../../../shared/course/english/readingText.ts";
import { SpeakButton } from "./SpeakButton";
import { useLessonMessages } from "../../i18n/lesson/catalogs";

// The pieces of a reading, shared by a track lesson's reading step and the Reading page: the text with its marked
// words, the panel that explains the chosen word, and the Vietnamese summary.

type ArticleProps = { reading: Reading; chosenTerm: string | null; onChoose: (term: string) => void; className: string; footer?: ReactNode };

/** The text, each paragraph with a button to hear it; a marked word is a button that chooses it. */
export function ReadingArticle({ reading, chosenTerm, onChoose, className, footer }: ArticleProps) {
  const { reading: text } = useLessonMessages().text;
  return <article aria-labelledby="reading-title" className={`overflow-y-auto rounded-2xl border border-gray-200 bg-white p-3 sm:p-4 ${className}`}>
    <p className="text-xs font-bold uppercase text-emerald-700">{reading.kind}</p>
    <h3 id="reading-title" lang="en-GB" className="text-lg font-black">{reading.title}</h3>
    {reading.paragraphs.map((paragraph, index) => <div key={index} className="mt-2 flex items-start gap-2">
      <p lang="en-GB" className="whitespace-pre-line leading-relaxed text-gray-800">{readingSegments(paragraph).map((segment, at) => segment.term
        ? <button key={at} type="button" aria-pressed={chosenTerm === segment.term} onClick={() => onChoose(segment.term ?? "")}
          className={`rounded px-0.5 font-semibold underline decoration-emerald-500 decoration-2 underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600 ${chosenTerm === segment.term ? "bg-emerald-100" : "hover:bg-emerald-50"}`}>{segment.text}</button>
        : <span key={at}>{segment.text}</span>)}</p>
      <SpeakButton text={plainReadingText(paragraph)} label={text.hearParagraph(index + 1)} />
    </div>)}
    {footer}
  </article>;
}

/** What the chosen word means, or how to choose one. */
export function ChosenWordPanel({ word }: { word: GlossaryWord | undefined }) {
  const { reading: text } = useLessonMessages().text;
  return <section aria-live="polite" aria-label={text.chosenWord} className="rounded-2xl border border-gray-200 bg-emerald-50/60 p-3 text-sm">
    {word ? <>
      <p><span lang="en-GB" className="text-base font-black">{word.word}</span> <span className="text-gray-500">{word.ipa} · {word.partOfSpeech}</span></p>
      <p lang="vi" className="mt-1 font-semibold text-emerald-900">{word.vietnamese}</p>
      <p lang="en-GB" className="mt-1 text-gray-700">{word.definition}</p>
    </> : <p className="text-gray-600">{text.chooseWord}</p>}
  </section>;
}

/** The reading's Vietnamese summary, folded away until the learner wants to check what they understood. */
export function SummaryDetails({ summaryVi }: { summaryVi: string }) {
  return <details className="rounded-2xl border border-gray-200 bg-white p-3 text-sm">
    <summary className="cursor-pointer font-bold">Tóm tắt bằng tiếng Việt <span className="font-normal text-gray-500">· Summary</span></summary>
    <p lang="vi" className="mt-2 text-gray-700">{summaryVi}</p>
  </details>;
}
