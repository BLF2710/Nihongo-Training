import { useState } from "react";
import type { EnglishWord, Reading } from "../../../../shared/course/english/schema.ts";
import { plainReadingText, readingSegments } from "../../../../shared/course/english/readingText.ts";
import { SpeakButton } from "./SpeakButton";

type ReadingStepProps = { reading: Reading; vocabulary: readonly EnglishWord[] };

/** A track lesson's text. Its vocabulary words are marked; choosing one shows its meaning beside the text, and the
 *  Vietnamese summary is there for checking what was understood. The text scrolls on its own, so the page fits. */
export function ReadingStep({ reading, vocabulary }: ReadingStepProps) {
  const [chosenTerm, setChosenTerm] = useState<string | null>(null);
  const wordOf = (term: string) => vocabulary.find(word => word.word.toLowerCase() === term.toLowerCase());
  const chosen = chosenTerm ? wordOf(chosenTerm) : undefined;
  return <div>
    <h2 className="text-xl font-black sm:text-2xl">Reading <span lang="vi" className="text-base font-semibold text-gray-500">· Đọc hiểu</span></h2>
    <div className="mt-2 grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-5">
      <article aria-labelledby="reading-title" className="max-h-[calc(100dvh-37rem)] overflow-y-auto rounded-2xl border bg-white p-3 sm:max-h-[calc(100dvh-24.5rem)] sm:p-4">
        <p className="text-xs font-bold uppercase text-emerald-700">{reading.kind}</p>
        <h3 id="reading-title" lang="en-GB" className="text-lg font-black">{reading.title}</h3>
        {reading.paragraphs.map((paragraph, index) => <div key={index} className="mt-2 flex items-start gap-2">
          <p lang="en-GB" className="leading-relaxed text-gray-800">{readingSegments(paragraph).map((segment, at) => segment.term
            ? <button key={at} type="button" aria-pressed={chosenTerm === segment.term} onClick={() => setChosenTerm(segment.term ?? null)}
              className={`rounded px-0.5 font-semibold underline decoration-emerald-500 decoration-2 underline-offset-2 focus-visible:outline-2 focus-visible:outline-emerald-600 ${chosenTerm === segment.term ? "bg-emerald-100" : "hover:bg-emerald-50"}`}>{segment.text}</button>
            : <span key={at}>{segment.text}</span>)}</p>
          <SpeakButton text={plainReadingText(paragraph)} label={`Hear paragraph ${index + 1}`} />
        </div>)}
      </article>
      <aside className="space-y-3">
        <section aria-live="polite" aria-label="Chosen word" className="rounded-2xl border bg-emerald-50/60 p-3 text-sm">
          {chosen ? <>
            <p><span lang="en-GB" className="text-base font-black">{chosen.word}</span> <span className="text-gray-500">{chosen.ipa} · {chosen.partOfSpeech}</span></p>
            <p lang="vi" className="mt-1 font-semibold text-emerald-900">{chosen.vietnamese}</p>
            <p lang="en-GB" className="mt-1 text-gray-700">{chosen.definition}</p>
          </> : <p className="text-gray-600">Choose an underlined word to see what it means.</p>}
        </section>
        <details className="rounded-2xl border bg-white p-3 text-sm">
          <summary className="cursor-pointer font-bold">Tóm tắt bằng tiếng Việt <span className="font-normal text-gray-500">· Summary</span></summary>
          <p lang="vi" className="mt-2 text-gray-700">{reading.summaryVi}</p>
        </details>
      </aside>
    </div>
  </div>;
}
