import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { mounted } from '../testing/dom.testing';
import { englishIn } from '../testing/english.testing';
import { SiteFrame } from './site.frame';
import { sitePackages } from './site.packages';
import { packageHref, sitePaths } from './site.paths';

import css from './site.module.css';

const footerLinks = (root: Element): (string | null)[] =>
  Array.from(root.querySelectorAll('footer a'), (link) => link.getAttribute('href'));

describe('SiteFrame', () => {
  afterEach(() => {
    chooseLocale('en');
    localStorage.clear();
  });

  it('puts the page between the loading bar and the footer', () => {
    const page = mounted(() => (
      <SiteFrame>
        <main>Page</main>
      </SiteFrame>
    ));
    const [bar, main, footer] = Array.from(page.host.children);

    expect(bar?.hasAttribute('hidden')).toBe(true);
    expect(main?.textContent).toBe('Page');
    expect(footer?.tagName).toBe('FOOTER');
    page.dispose();
  });

  // the style sheet hides a footer that follows the bar at once: alone on screen, it would be pushed out
  it('leaves the footer right after the bar only until a page is in', () => {
    const footerAlone = (view: Element): boolean => view.querySelector(`.${css.loading} + footer`) !== null;
    const empty = mounted(() => <SiteFrame />);
    const full = mounted(() => (
      <SiteFrame>
        <main>Page</main>
      </SiteFrame>
    ));

    expect([footerAlone(empty.host), footerAlone(full.host)]).toEqual([true, false]);
    expect(readFileSync(resolve(import.meta.dirname, 'site.module.css'), 'utf8')).toMatch(
      /\.loading \+ footer \{\s*visibility: hidden;/
    );
    empty.dispose();
    full.dispose();
  });

  it('leads from every page to every package, to dommy’s guides and to the source', () => {
    const page = mounted(() => <SiteFrame />);
    const links = footerLinks(page.host);

    expect(links).toEqual(expect.arrayContaining(sitePackages.map(packageHref)));
    expect(links).toEqual(
      expect.arrayContaining([
        sitePaths.docs,
        sitePaths.evolution,
        sitePaths.dommyApi,
        sitePaths.memory,
        sitePaths.labs,
      ])
    );
    expect(links).toContain('https://github.com/JsPowWow/reely');
    page.dispose();
  });

  it('speaks Russian when the site does, keeping the names as they are', async () => {
    const page = mounted(() => <SiteFrame />);
    chooseLocale('ru');
    await textsLoaded();

    expect(page.host.querySelector('footer nav')?.getAttribute('aria-label')).toBe('По всему сайту');
    expect(englishIn(page.host)).toEqual([]);
    page.dispose();
  });
});
