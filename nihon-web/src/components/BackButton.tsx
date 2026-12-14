import { useBack } from "../lib/useBack";
import { useMenuMessages } from "../i18n/menu/catalogs";
import { useCourseInterfaceLocale } from "../i18n/useCourseInterfaceLocale";

/** A page's parent (where Back leads when there is no previous page, e.g. Settings → your profile), and whether
 *  leaving is allowed right now. */
export type BackTarget = { to: string; canLeave?: () => boolean };

type Props = { className?: string; fallback?: string; target?: BackTarget };

/** Goes back to the previous page; with no previous page, up to the page's parent or `fallback`. */
export default function BackButton({ className = "text-sm font-semibold text-gray-600 hover:underline", fallback = "/", target }: Props) {
  const back = useBack(target?.to ?? fallback);
  const text = useMenuMessages();
  const locale = useCourseInterfaceLocale();
  const go = () => { if (!target?.canLeave || target.canLeave()) back(); };
  return <button type="button" onClick={go} lang={locale} className={className}>{text.back}</button>;
}
