import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { docTopics } from '../pages/docs/docs.topics';
import { evolutionSteps } from '../pages/evolution/evolution.steps';
import { siteRoutes } from '../routing/routes';
import { pagedPackages } from './site.packages';
import { docHref, packageHref, sitePaths, stepHref } from './site.paths';

const origin = 'https://reely-free-dom.netlify.app';
const app = resolve(import.meta.dirname, '../..');
const read = (file: string): string => readFileSync(resolve(app, file), 'utf8');

// every route of the site has its pages here: a new one does not compile until it says which
const pagesOf: Record<keyof typeof sitePaths, readonly string[]> = {
  home: [sitePaths.home],
  // a section of the home page
  packages: [],
  dommy: [sitePaths.dommy],
  dommyApi: [sitePaths.dommyApi],
  docs: [sitePaths.docs],
  docsTopic: docTopics.map(({ slug }) => docHref(slug)),
  evolution: [sitePaths.evolution],
  evolutionStep: evolutionSteps.map(({ slug }) => stepHref(slug)),
  labs: [sitePaths.labs],
  memory: [sitePaths.memory],
  package: pagedPackages.map(packageHref),
  unknown: [],
};
const pages = Object.values(pagesOf).flat();

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((page) => `  <url><loc>${origin}${page}</loc></url>`).join('\n')}
</urlset>
`;

describe('what a crawler or a link preview reads', () => {
  // `npx nx test free-dom -- -u` writes it again after a page is added or removed
  it('lists every page in the sitemap', async () => {
    await expect(sitemap).toMatchFileSnapshot(resolve(app, 'public/sitemap.xml'));
  });

  it('lists only pages the site has', async () => {
    for (const page of pages) {
      expect(await siteRoutes(page), page).toBeDefined();
    }
  }, 30_000);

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
    expect(content('twitter:card')).toBe('summary_large_image');
    expect(content('og:image')).toBe(`${origin}/og.png`);
    expect(existsSync(resolve(app, 'public/og.png'))).toBe(true);
    // the PNG header holds the width and height the tags promise
    const png = readFileSync(resolve(app, 'public/og.png'));
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
    expect([content('og:image:width'), content('og:image:height')]).toEqual(['1200', '630']);
  });

  it('serves its fonts itself', () => {
    const page = read('index.html') + read('src/styles.css') + read('src/fonts.css');
    expect(page).not.toMatch(/fonts\.(googleapis|gstatic)\.com/);
  });
});
