import { mount } from '@reely/dommy';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { advancedOutline } from './advanced.outline';
import { DocsPage } from './docs.page';

const disposers: VoidFunction[] = [];

const page = (): HTMLElement => {
  const host = document.createElement('div');
  disposers.push(mount(host, () => <DocsPage slug='advanced' />));
  return host;
};

const speak = async (locale: 'en' | 'ru'): Promise<void> => {
  chooseLocale(locale);
  await textsLoaded();
};

const ids = (): string[] => advancedOutline.flatMap(([section, parts]) => [section, ...parts]);

describe.each(['en', 'ru'] as const)('the advanced topics page (%s)', (locale) => {
  beforeEach(() => speak(locale));
  afterEach(() => {
    disposers.splice(0).forEach((dispose) => dispose());
    chooseLocale('en');
  });

  it('has a heading for every entry of its contents, in their order', () => {
    const headings = Array.from(page().querySelectorAll('article h2, article h3'), (heading) => heading.id);

    expect(headings).toEqual(ids());
  });

  it('links each contents entry to its heading, named after it', () => {
    const shown = page();
    const links = Array.from(shown.querySelectorAll('article nav a'));

    expect(links.map((link) => link.getAttribute('href'))).toEqual(ids().map((id) => `#${id}`));
    expect(links.map((link) => link.textContent)).toEqual(
      ids().map((id) => shown.querySelector(`[id='${id}']`)?.textContent)
    );
  });

  it('starts with the contents, and puts no demo above them', () => {
    const shown = page();

    expect(shown.querySelector('article')?.firstElementChild?.tagName).toBe('NAV');
    expect(shown.querySelector('section figure')).toBeNull();
    expect(shown.querySelectorAll('article figure')).toHaveLength(5);
  });
});
