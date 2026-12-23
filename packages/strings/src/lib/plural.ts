/** The forms of a word by count; `other` is the one used where a form is not given. */
export type PluralForms = Partial<Record<Intl.LDMLPluralRule, string>> & { other: string };

/**
 * Picks the form of a word for a count by the plural rules of `locale` (one, few, many…); the runtime's
 * own locale when none is given.
 */
export const plural = (count: number, forms: PluralForms, locale?: string): string =>
  forms[new Intl.PluralRules(locale).select(count)] ?? forms.other;
