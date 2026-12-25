import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { homeHead } from '../pages/home/home.page';
import { siteRoutes } from '../routing/routes';
import { siteOrigin as origin } from './site.origin';
import { sitePages } from './site.pages';

const app = resolve(import.meta.dirname, '../..');
const read = (file: string): string => readFileSync(resolve(app, file), 'utf8');

// an address that only repeats another page is left out: its canonical names that page
const pages = sitePages.filter(({ path, head }) => head().canonical === path).map(({ path }) => path);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .flatMap((page) => [`${origin}${page}`, `${origin}${page}?lang=ru`])
  .map((url) => `  <url><loc>${url}</loc></url>`)
  .join('\n')}
</urlset>
`;

describe('what a crawler or a link preview reads', () => {
  // `npx nx test free-dom -- -u` writes it again after a page is added or removed
  it('lists every page in the sitemap', async () => {
    await expect(sitemap).toMatchFileSnapshot(resolve(app, 'public/sitemap.xml'));
  });

  it('gives every page a canonical address among the pages the site has', () => {
    for (const { path, head } of sitePages) {
      expect(pages, path).toContain(head().canonical);
    }
  });

  it('lists only pages the site has', async () => {
    for (const page of pages) {
      expect(await siteRoutes(page), page).toBeDefined();
    }
  }, 30_000);

  // the home page's words are in the template too, for the development server
  it('describes the home page in `index.html` as the home page does at runtime', () => {
    expect(read('index.html')).toContain(`content="${homeHead().description}"`);
  });

  it('points robots at the sitemap', () => {
    expect(read('public/robots.txt')).toContain(`Sitemap: ${origin}/sitemap.xml`);
  });

  it('describes the site and its preview image without running a script', () => {
    const head = new DOMParser().parseFromString(read('index.html'), 'text/html').head;
    const content = (key: string): string =>
      head.querySelector(`meta[name="${key}"], meta[property="${key}"]`)?.getAttribute('content') ?? '';

    expect(content('description')).not.toBe('');
    expect(content('og:description')).toBe(content('description'));
    expect(content('og:title')).not.toBe('');
    expect(content('og:locale')).toBe('en_US');
    expect(content('twitter:card')).toBe('summary_large_image');
    expect(content('og:image')).toBe(`${origin}/og.png`);
    expect(existsSync(resolve(app, 'public/og.png'))).toBe(true);
    // the PNG header holds the width and height the tags promise
    const png = readFileSync(resolve(app, 'public/og.png'));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect([content('og:image:width'), content('og:image:height')]).toEqual(['1200', '630']);
  });

  it('says in each language what a reader without JavaScript is missing', () => {
    const template = new DOMParser().parseFromString(read('index.html'), 'text/html');
    const notes = template.querySelector('noscript')?.textContent ?? '';

    expect(notes).toContain('JavaScript');
    expect(notes).toMatch(/[а-я]/);
  });

  it('serves its fonts itself', () => {
    const page = read('index.html') + read('src/styles.css') + read('src/fonts.css');
    expect(page).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  });
});
