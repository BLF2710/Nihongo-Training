import { useState } from "react";
import type { EnglishWord, Reading } from "../../../../shared/course/english/schema.ts";
import { glossaryWordOf } from "../../lib/englishReading";
import { ChosenWordPanel, ReadingArticle, SummaryDetails } from "./ReadingArticle";

type ReadingStepProps = { reading: Reading; vocabulary: readonly EnglishWord[] };

/** A track lesson's text. Its vocabulary words are marked; choosing one shows its meaning beside the text, and the
 *  Vietnamese summary is there for checking what was understood. The text scrolls on its own, so the page fits. */
export function ReadingStep({ reading, vocabulary }: ReadingStepProps) {
  const [chosenTerm, setChosenTerm] = useState<string | null>(null);
  return <div>
    <h2 className="text-xl font-black sm:text-2xl">Reading <span lang="vi" className="text-base font-semibold text-gray-500">· Đọc hiểu</span></h2>
    <div className="mt-2 grid gap-3 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-5">
      <ReadingArticle reading={reading} chosenTerm={chosenTerm} onChoose={setChosenTerm} className="max-h-[calc(100dvh-37rem)] sm:max-h-[calc(100dvh-24.5rem)]" />
      <aside className="space-y-3">
        <ChosenWordPanel word={glossaryWordOf(vocabulary, chosenTerm)} />
        <SummaryDetails summaryVi={reading.summaryVi} />
      </aside>
    </div>
  </div>;
}
