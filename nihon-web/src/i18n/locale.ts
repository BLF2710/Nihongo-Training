import { useSyncExternalStore } from "react";

// The language the site's own words are shown in (buttons, headings, hints), chosen per browser. It is separate from the
// course language (`useLanguage`): a Vietnamese learner studies English with a Vietnamese interface, or an English one.

export const INTERFACE_LOCALES = ["en", "vi"] as const;
export type InterfaceLocale = (typeof INTERFACE_LOCALES)[number];
export const DEFAULT_INTERFACE_LOCALE: InterfaceLocale = "en";
/** What each locale is called in its own language, for the switch. */
export const LOCALE_NAMES: Record<InterfaceLocale, string> = { en: "English", vi: "Tiếng Việt" };

const KEY = "interfaceLocale";
const listeners = new Set<() => void>();

const isInterfaceLocale = (value: unknown): value is InterfaceLocale => INTERFACE_LOCALES.some(locale => locale === value);

/** A saved value as a locale: anything unknown (or nothing saved) reads as the default. */
export const parseInterfaceLocale = (value: unknown): InterfaceLocale => isInterfaceLocale(value) ? value : DEFAULT_INTERFACE_LOCALE;

export function getInterfaceLocale(): InterfaceLocale {
  try { return parseInterfaceLocale(localStorage.getItem(KEY)); } catch { return DEFAULT_INTERFACE_LOCALE; }
}

export function setInterfaceLocale(locale: InterfaceLocale) {
  try { localStorage.setItem(KEY, locale); } catch { /* The choice then lasts only until the page is reloaded. */ }
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  // Another tab's choice applies here too.
  const onStorage = (event: StorageEvent) => { if (event.key === KEY) listener(); };
  listeners.add(listener);
  window.addEventListener("storage", onStorage);
  return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
}

export const useInterfaceLocale = () => useSyncExternalStore(subscribe, getInterfaceLocale, () => DEFAULT_INTERFACE_LOCALE);

/** The catalog of the chosen locale, from an area's catalogs (one per locale). */
export function useMessages<Messages>(catalogs: Readonly<Record<InterfaceLocale, Messages>>): Messages {
  return catalogs[useInterfaceLocale()];
}
