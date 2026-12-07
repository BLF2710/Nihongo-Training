import { setThemePreference, useDarkActive, useThemePreference } from "../lib/theme";
import { useMenuMessages } from "../i18n/menu/catalogs";
import type { ThemePreference } from "../lib/theme";

const ORDER: ThemePreference[] = ["system", "light", "dark"];
const ICONS: Record<ThemePreference, string> = { system: "🖥️", light: "☀️", dark: "🌙" };

/** A compact button that cycles System → Light → Dark. */
export function ThemeButton({ className = "" }: { className?: string }) {
  const preference = useThemePreference();
  const dark = useDarkActive();
  const { theme } = useMenuMessages();
  const next = ORDER[(ORDER.indexOf(preference) + 1) % ORDER.length];
  return <button type="button" onClick={() => setThemePreference(next)} title={theme.current(theme.names[preference])}
    aria-label={`${theme.current(theme.names[preference])}${preference === "system" ? theme.showing(dark) : ""}${theme.switchTo(theme.names[next])}`}
    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-lg hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-emerald-600 ${className}`}>
    <span aria-hidden="true">{ICONS[preference]}</span>
  </button>;
}

