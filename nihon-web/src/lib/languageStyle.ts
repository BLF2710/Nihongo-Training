// Each course can have its own look: a class on <body> that retints the palette and restyles headings for every page
// while that language is chosen. Languages without an entry keep the site's island look.
const LANGUAGE_STYLE_CLASSES: Readonly<Record<string, string>> = { english: "medieval" };

/** Every course look's class, so switching language can take the old one off. */
export const ALL_LANGUAGE_STYLE_CLASSES: readonly string[] = Object.values(LANGUAGE_STYLE_CLASSES);

/** The class that gives a language's pages their look, or undefined for the island look. */
export function languageStyleClass(language: string): string | undefined {
  return LANGUAGE_STYLE_CLASSES[language];
}
