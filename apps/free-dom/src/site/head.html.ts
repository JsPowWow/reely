/** A page's words: the tab's title and the description a search result or a link preview shows. */
export interface PageHead {
  readonly title: string;
  readonly description: string;
}

/** A page's head as it stands in its HTML file, before any script runs. */
export interface StaticHead extends PageHead {
  readonly lang: string;
  /** The page's own address; a page without one, the not-found page, names none. */
  readonly url?: string;
}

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

/** `html` with the page's own head: its title, description and language, and its address when it has one. */
export const withHead = (html: string, { title, description, lang, url }: StaticHead): string => {
  const filled = (
    [
      [/(<html lang=")[^"]*(")/, lang, '<html lang>'],
      [/(<title>)[^<]*(<\/title>)/, title, '<title>'],
      [metaContent('description'), description, 'description'],
      [metaContent('og:title'), title, 'og:title'],
      [metaContent('og:description'), description, 'og:description'],
    ] as const
  ).reduce((made, [place, text, tag]) => fill(made, place, escaped(text), tag), html);

  if (!url) {
    return filled;
  }
  const address = escaped(url);
  const links = `  <meta property="og:url" content="${address}" />\n    <link rel="canonical" href="${address}" />\n  </head>`;
  return filled.replace('</head>', () => links);
};

/** The heads of every page and of the not-found page, in one language. */
export interface SiteHeads {
  readonly pages: readonly (PageHead & { readonly path: string })[];
  readonly notFound: PageHead;
}

// `about.html`, not `about/index.html`: Netlify serves the first at `/about`, and moves `/about` to `/about/` for the second
const fileOf = (path: string): string => (path === '/' ? 'index.html' : `${path.slice(1)}.html`);

/**
 * The HTML files of the site, by name: the built `template` with each page's head in English, the same under `ru/`
 * in Russian, `404.html`, and the Netlify rules that answer `?lang=ru` with the Russian file.
 */
export const headFiles = (
  template: string,
  { en, ru }: { readonly en: SiteHeads; readonly ru: SiteHeads },
  origin: string
): { pages: Record<string, string>; redirects: string } => {
  const english = en.pages.map(({ path, ...head }): [string, string] => [
    fileOf(path),
    withHead(template, { ...head, lang: 'en', url: `${origin}${path}` }),
  ]);
  const russian = ru.pages.map(({ path, ...head }): [string, string] => [
    `ru/${fileOf(path)}`,
    withHead(template, { ...head, lang: 'ru', url: `${origin}${path}?lang=ru` }),
  ]);
  const missing: [string, string] = ['404.html', withHead(template, { ...en.notFound, lang: 'en' })];
  return {
    pages: Object.fromEntries([...english, ...russian, missing]),
    redirects: ru.pages.map(({ path }) => `${path}  lang=ru  /ru/${fileOf(path)}  200!\n`).join(''),
  };
};
