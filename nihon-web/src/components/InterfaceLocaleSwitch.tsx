import { INTERFACE_LOCALES, LOCALE_NAMES, setInterfaceLocale, useInterfaceLocale } from "../i18n/locale";
import { focusRing } from "./englishStudy/EnglishStudyFrame";

const SHORT_NAMES = { en: "EN", vi: "VI" } as const;

/** Two buttons choosing the language of the site's own words; each is named in its own language. */
export function InterfaceLocaleSwitch({ label, className = "" }: { label: string; className?: string }) {
  const chosen = useInterfaceLocale();
  return <div role="group" aria-label={label} className={`flex shrink-0 rounded-xl border border-gray-300 bg-white p-0.5 shadow-sm ${className}`}>
    {INTERFACE_LOCALES.map(locale => <button key={locale} type="button" lang={locale} aria-pressed={locale === chosen} title={LOCALE_NAMES[locale]}
      aria-label={LOCALE_NAMES[locale]} onClick={() => setInterfaceLocale(locale)}
      className={`rounded-lg px-2 py-1.5 text-xs font-black ${focusRing} ${locale === chosen ? "bg-emerald-700 text-white" : "text-gray-600 hover:bg-gray-100"}`}>
      {SHORT_NAMES[locale]}
    </button>)}
  </div>;
}
