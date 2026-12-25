import type { Locale } from '../i18n/locale';

/** A page's words: the tab's title and the description a search result or a link preview shows. */
export interface PageHead {
  readonly title: string;
  readonly description: string;
  /** The path search engines index this page under; a page without one, the not-found page, names no address. */
  readonly canonical?: string;
}

/** A page's head as it stands in its HTML file, before any script runs. */
export interface StaticHead extends PageHead {
  readonly lang: Locale;
}

/** How a link preview names each language. */
export const ogLocales: Readonly<Record<Locale, string>> = { en: 'en_US', ru: 'ru_RU' };

/** A page's address in its language, and the address of the page in each language (`x-default` for any other). */
export const addressesOf = (
  canonical: string,
  lang: Locale,
  origin: string
): { url: string; alternates: readonly (readonly [string, string])[] } => {
  const en = `${origin}${canonical}`;
  const ru = `${en}?lang=ru`;
  return {
    url: lang === 'ru' ? ru : en,
    alternates: [
      ['en', en],
      ['ru', ru],
      ['x-default', en],
    ],
  };
};

const entities: Readonly<Record<string, string>> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };

const escaped = (text: string): string => text.replace(/[&<>"]/g, (char) => entities[char] ?? char);

// a function as the replacement, so `$` in the text is only text
const fill = (html: string, place: RegExp, text: string, tag: string): string => {
  if (!place.test(html)) {
    throw new Error(`No ${tag} to fill in the built page`);
  }
  return html.replace(place, (_match, before: string, after: string) => `${before}${text}${after}`);
};

const metaContent = (key: string): RegExp => new RegExp(`(<meta\\s+(?:name|property)="${key}"\\s+content=")[^"]*(")`);

/** `html` with the page's own head: its title, description and language, and its addresses when it has them. */
export const withHead = (html: string, { title, description, lang, canonical }: StaticHead, origin: string): string => {
  const filled = (
    [
      [/(<html lang=")[^"]*(")/, lang, '<html lang>'],
      [/(<title>)[^<]*(<\/title>)/, title, '<title>'],
      [metaContent('description'), description, 'description'],
      [metaContent('og:title'), title, 'og:title'],
      [metaContent('og:description'), description, 'og:description'],
      [metaContent('og:locale'), ogLocales[lang], 'og:locale'],
    ] as const
  ).reduce((made, [place, text, tag]) => fill(made, place, escaped(text), tag), html);

  if (!canonical) {
    return filled;
  }
  const { url, alternates } = addressesOf(canonical, lang, origin);
  const links = [
    `<meta property="og:url" content="${escaped(url)}" />`,
    `<link rel="canonical" href="${escaped(url)}" />`,
    ...alternates.map(([hreflang, href]) => `<link rel="alternate" hreflang="${hreflang}" href="${escaped(href)}" />`),
  ];
  return filled.replace('</head>', () => `  ${links.join('\n    ')}\n  </head>`);
};

/** The comments a prerendered page stands between in its HTML file. */
export const pageStart = 'page';
export const pageEnd = '/page';

/** What a page's file holds past the built template's own: its markup and the style sheets that markup wears. */
export interface PageBody {
  readonly body?: string;
  readonly styles?: readonly string[];
}

// Text painted before its faces arrive moves when they do, so a page is held until the faces its own layout asks
// for are in, or three seconds have passed. Both scripts or neither: with no script, nothing is held
export const holdForFonts = "document.documentElement.dataset.fonts=''";
export const showWithFonts =
  '{const show=()=>delete document.documentElement.dataset.fonts;' +
  'document.body.offsetHeight;document.fonts.ready.then(show);setTimeout(show,3000)}';

// a function as the replacement, so `$` in the page is only text
const withBody = (html: string, { body, styles = [] }: PageBody): string => {
  if (body === undefined) {
    return html;
  }
  const links = styles.map((href) => `  <link rel="stylesheet" crossorigin href="${escaped(href)}" />\n  `);
  return html
    .replace('</head>', () => `${links.join('')}  <script>${holdForFonts}</script>\n  </head>`)
    .replace('</body>', () => `<!--${pageStart}-->${body}<!--${pageEnd}-->\n<script>${showWithFonts}</script>\n  </body>`);
};

/** The heads of every page and of the not-found page, in one language. */
export interface SiteHeads {
  readonly pages: readonly (PageHead & PageBody & { readonly path: string })[];
  readonly notFound: PageHead;
}

// `about.html`, not `about/index.html`: Netlify serves the first at `/about`, and moves `/about` to `/about/` for the second
const fileOf = (path: string): string => (path === '/' ? 'index.html' : `${path.slice(1)}.html`);

/**
 * The HTML files of the site, by name: the built `template` with each page's head in English, the same under `ru/`
 * in Russian (from `russianTemplate`), `404.html`, and the Netlify rules that answer `?lang=ru` with the Russian file.
 */
export const headFiles = (
  template: string,
  { en, ru }: { readonly en: SiteHeads; readonly ru: SiteHeads },
  origin: string,
  russianTemplate: string = template
): { pages: Record<string, string>; redirects: string } => {
  const english = en.pages.map(({ path, body, styles, ...head }): [string, string] => [
    fileOf(path),
    withBody(withHead(template, { ...head, lang: 'en' }, origin), { body, styles }),
  ]);
  const russian = ru.pages.map(({ path, body, styles, ...head }): [string, string] => [
    `ru/${fileOf(path)}`,
    withBody(withHead(russianTemplate, { ...head, lang: 'ru' }, origin), { body, styles }),
  ]);
  const missing: [string, string] = ['404.html', withHead(template, { ...en.notFound, lang: 'en' }, origin)];
  return {
    pages: Object.fromEntries([...english, ...russian, missing]),
    redirects: ru.pages.map(({ path }) => `${path}  lang=ru  /ru/${fileOf(path)}  200!\n`).join(''),
  };
};
