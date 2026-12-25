import { signal } from '@reely/dommy';

import { chooseLocale } from '../i18n/locale';
import { mounted } from '../testing/dom.testing';
import { showHead } from './page.head';
import { siteOrigin } from './site.origin';

import type { PageHead } from './head.html';

const attribute = (selector: string, name: string): string | null | undefined =>
  document.head.querySelector(selector)?.getAttribute(name);

const canonical = (): string | null | undefined => attribute('link[rel="canonical"]', 'href');

describe('showHead', () => {
  afterAll(() => {
    chooseLocale('en');
    localStorage.clear();
    document.head.replaceChildren();
  });

  // a reader who moved here by a link shares this address, not the one the tab was opened at
  it('names the page shown to link previews and search engines, following the language', () => {
    chooseLocale('en');
    const head = signal<PageHead>({ title: 'Signals', description: 'Values.', canonical: '/signals' });
    const page = mounted(() => {
      showHead(() => head.value);
      return document.createElement('main');
    });

    expect(document.title).toBe('Signals');
    expect(canonical()).toBe(`${siteOrigin}/signals`);
    expect(attribute('meta[property="og:url"]', 'content')).toBe(`${siteOrigin}/signals`);
    expect(attribute('meta[property="og:title"]', 'content')).toBe('Signals');
    expect(attribute('meta[property="og:description"]', 'content')).toBe('Values.');
    expect(attribute('link[hreflang="ru"]', 'href')).toBe(`${siteOrigin}/signals?lang=ru`);

    chooseLocale('ru');
    expect(canonical()).toBe(`${siteOrigin}/signals?lang=ru`);
    expect(attribute('meta[property="og:locale"]', 'content')).toBe('ru_RU');
    expect(document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"]')).toHaveLength(4);

    head.value = { title: 'Not found', description: 'No page.' };
    expect(document.head.querySelector('link[rel="canonical"], link[rel="alternate"], meta[property="og:url"]')).toBeNull();

    page.dispose();
  });
});
