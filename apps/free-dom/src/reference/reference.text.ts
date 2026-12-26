import { localized } from '../i18n/localized';

/**
 * The summaries of the reference in the language of the site, by their English text, which is the JSDoc:
 * a rewritten one reads in English until it is translated anew.
 */
export type ReferenceText = Readonly<Record<string, string>>;

export const referenceText = localized<ReferenceText>({}, () =>
  import('./reference.text.ru').then((module) => module.ru)
);
