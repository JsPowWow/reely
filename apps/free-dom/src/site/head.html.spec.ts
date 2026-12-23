import { headFiles, withHead } from './head.html';

const template = `<!DOCTYPE html>
<html lang="en">
  <head>
    <title>reely</title>
    <meta
      name="description"
      content="Small packages."
    />
    <meta property="og:title" content="reely: packages" />
    <meta
      property="og:description"
      content="Small packages."
    />
  </head>
  <body></body>
</html>
`;

const page = { title: 'Signals | reely', description: 'Reactive values.', lang: 'en' };

const headOf = (html: string): Document => new DOMParser().parseFromString(html, 'text/html');

const content = (document: Document, key: string): string | null | undefined =>
  document.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute('content');

describe('withHead', () => {
  it('gives the built page its own title, description, address and language', () => {
    const url = 'https://site.test/signals?lang=ru';
    const made = headOf(withHead(template, { ...page, lang: 'ru', url }));

    expect(made.title).toBe('Signals | reely');
    expect(content(made, 'description')).toBe('Reactive values.');
    expect(content(made, 'og:title')).toBe('Signals | reely');
    expect(content(made, 'og:description')).toBe('Reactive values.');
    expect(content(made, 'og:url')).toBe(url);
    expect(made.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(url);
    expect(made.documentElement.lang).toBe('ru');
  });

  it('names no address for a page that has none, the not-found page', () => {
    const made = headOf(withHead(template, page));

    expect(made.querySelector('link[rel="canonical"], meta[property="og:url"]')).toBeNull();
  });

  it('keeps any text it is given as text', () => {
    const text = `a <title> & "quotes" $& $1 </head>`;
    const made = headOf(
      withHead(template, { ...page, title: text, description: text, url: 'https://site.test/?a="&b' })
    );

    expect(made.title).toBe(text);
    expect(content(made, 'description')).toBe(text);
    expect(content(made, 'og:url')).toBe('https://site.test/?a="&b');
  });

  it('fails the build when the template has lost a tag it fills', () => {
    expect(() => withHead('<html lang="en"><head></head></html>', page)).toThrow('<title>');
  });
});

describe('headFiles', () => {
  const words = (title: string): { title: string; description: string } => ({ title, description: `About ${title}` });
  const heads = (name: string): Parameters<typeof headFiles>[1]['en'] => ({
    pages: [
      { path: '/', ...words(`${name} home`) },
      { path: '/dommy/docs', ...words(`${name} docs`) },
    ],
    notFound: words(`${name} missing`),
  });
  const files = headFiles(template, { en: heads('en'), ru: heads('ru') }, 'https://site.test');
  const titleIn = (file: string): string => headOf(files.pages[file] ?? '').title;

  it('writes a page at a file its address serves without a redirect, and the Russian one under `ru/`', () => {
    expect(Object.keys(files.pages).sort()).toEqual([
      '404.html',
      'dommy/docs.html',
      'index.html',
      'ru/dommy/docs.html',
      'ru/index.html',
    ]);
    expect(titleIn('index.html')).toBe('en home');
    expect(titleIn('ru/dommy/docs.html')).toBe('ru docs');
    expect(titleIn('404.html')).toBe('en missing');
  });

  it('gives each language its own address', () => {
    const canonical = (file: string): string | null | undefined =>
      headOf(files.pages[file] ?? '')
        .querySelector('link[rel="canonical"]')
        ?.getAttribute('href');

    expect(canonical('dommy/docs.html')).toBe('https://site.test/dommy/docs');
    expect(canonical('ru/dommy/docs.html')).toBe('https://site.test/dommy/docs?lang=ru');
    expect(canonical('404.html')).toBeUndefined();
  });

  it('has Netlify answer `?lang=ru` with the Russian file, over the English one at the same path', () => {
    expect(files.redirects).toBe('/  lang=ru  /ru/index.html  200!\n/dommy/docs  lang=ru  /ru/dommy/docs.html  200!\n');
  });
});
