import type { InterfaceLocale } from "./locale.ts";

// Choosing a word's form by count with the language's own rules (Intl.PluralRules): English has "1 day" / "2 days";
// Vietnamese has one form for every count, so its catalog only gives `other`.

export type PluralForms = { one?: string; other: string };

const rulesByLocale = new Map<InterfaceLocale, Intl.PluralRules>();

function rulesFor(locale: InterfaceLocale) {
  const cached = rulesByLocale.get(locale);
  if (cached) return cached;
  const rules = new Intl.PluralRules(locale);
  rulesByLocale.set(locale, rules);
  return rules;
}

/** The form of a word for `count` in `locale`, falling back to `other`. */
export function selectPlural(locale: InterfaceLocale, count: number, forms: PluralForms): string {
  return rulesFor(locale).select(count) === "one" ? forms.one ?? forms.other : forms.other;
}
