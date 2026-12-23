import { isInstanceOf } from '@reely/utils';

import { sitePackages } from '../site/site.packages';

// code is not prose; `lang="en"` marks text quoted from the source, `translate="no"` a name that stays as it is
const skipped = 'code, pre, script, style, [lang="en"], [translate="no"]';

const spokenAttributes = ['aria-label', 'placeholder', 'title', 'alt'];

// names that Russian prose writes in Latin letters
const names = new Set(
  [
    'reely',
    'dommy',
    'npm',
    'GitHub',
    'DOM',
    'CSS',
    'JSX',
    'HTML',
    'API',
    'URL',
    'README',
    'TypeScript',
    'JavaScript',
    'Vite',
    'gzip',
    'kB',
    'ms',
    'push-pull',
    'ai-race',
    'act',
    'restructured',
    'web',
    'api',
    'count',
    'checkout',
    'WCAG',
    'Keyed',
    'Show',
    'eff',
    // the made-up cars, the user a preview names, and the example site
    'Comet',
    'Falcon',
    'Lynx',
    'Orca',
    'Vega',
    'Kite',
    'Mako',
    'Rook',
    'maria',
    ...sitePackages,
  ].map((name) => name.toLowerCase())
);

// a token with a dot, a slash, brackets and the like inside, in camelCase or all capitals is an identifier,
// a path, a code or an acronym (EUR, SPRING10, RU)
const isIdentifier = (token: string): boolean =>
  /[._/\\@<>(){}[\]=#$:]\S|\(\)|[a-z][A-Z]|^[A-Z0-9]{2,}$/.test(token) || names.has(token.toLowerCase());

const isEnglishWord = (word: string): boolean => /^[a-z]{2,}$/i.test(word) && !isIdentifier(word);

/**
 * Pure English: no Cyrillic letter, and at least one word of two or more Latin letters that is neither a name
 * the Russian text keeps (above) nor part of an identifier.
 */
const isEnglish = (text: string): boolean =>
  !/\p{Script=Cyrillic}/u.test(text) &&
  text
    .split(/[\s,;!?…"'“”«»]+/)
    .filter((token) => !isIdentifier(token))
    .some((token) => token.split(/[^\p{L}]+/u).some(isEnglishWord));

/** What a reader of `root` sees or hears in English: text nodes and spoken attributes, outside code. */
export const englishIn = (root: Element): string[] => {
  const found = new Set<string>();
  const report = (text: string): void => {
    isEnglish(text) && found.add(text.trim());
  };
  const walk = (element: Element): void => {
    if (element.matches(skipped)) {
      return;
    }
    spokenAttributes.forEach((name) => report(element.getAttribute(name) ?? ''));
    element.childNodes.forEach((child) => {
      if (isInstanceOf(Element, child)) {
        walk(child);
      } else if (child.nodeType === Node.TEXT_NODE) {
        report(child.textContent ?? '');
      }
    });
  };
  walk(root);
  report(document.title);
  return [...found];
};
