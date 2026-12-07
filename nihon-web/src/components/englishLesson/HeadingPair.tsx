import { useLessonMessages } from "../../i18n/lesson/catalogs";
import type { LessonHeadingId } from "../../i18n/lesson/en";

const ASIDE = "text-base font-semibold text-gray-500";

/** A lesson heading in the interface language, with the same heading in the other language beside it ("Practice ·
 *  Luyện tập", or "Luyện tập · Practice"), so the learner meets both. The caller supplies the heading element. */
export function HeadingPair({ id, asideClassName = ASIDE }: { id: LessonHeadingId; asideClassName?: string }) {
  const { text, locale, other, otherLocale } = useLessonMessages();
  return <><span lang={locale}>{text.headings[id]}</span> <span lang={otherLocale} className={asideClassName}>· {other.headings[id]}</span></>;
}
