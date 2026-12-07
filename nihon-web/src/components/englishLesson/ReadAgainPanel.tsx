import type { Reading } from "../../../../shared/course/english/schema.ts";
import { readingSegments } from "../../../../shared/course/english/readingText.ts";
import { HeadingPair } from "./HeadingPair";

/** A track lesson's text beside its comprehension questions, so an answer can be checked in the text without
 *  leaving the step. The lesson's words stay in bold; the text scrolls on its own, so the page fits. */
export function ReadAgainPanel({ reading }: { reading: Reading }) {
  return <article aria-labelledby="read-again-title" className="max-h-[calc(100dvh-27rem)] overflow-y-auto rounded-2xl border bg-emerald-50/40 p-3 text-sm">
    <p className="text-xs font-bold uppercase text-emerald-700"><span aria-hidden="true">📖 </span><HeadingPair id="readAgain" asideClassName="font-semibold normal-case text-gray-500" /></p>
    <h3 id="read-again-title" lang="en-GB" className="mt-1 font-black">{reading.title}</h3>
    {reading.paragraphs.map((paragraph, index) => <p key={index} lang="en-GB" className="mt-2 leading-relaxed text-gray-800">
      {readingSegments(paragraph).map((segment, at) => segment.term ? <strong key={at}>{segment.text}</strong> : <span key={at}>{segment.text}</span>)}
    </p>)}
  </article>;
}
