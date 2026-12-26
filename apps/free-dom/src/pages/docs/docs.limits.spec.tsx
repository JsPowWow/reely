import { mount } from '@reely/dommy';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { DommyPage } from '../dommy/dommy.page';
import { DocsPage } from './docs.page';
import { docTopics } from './docs.topics';

const disposers: VoidFunction[] = [];

const rendered = (view: () => Node): HTMLElement => {
  const host = document.createElement('div');
  disposers.push(mount(host, view));
  return host;
};

const renderedAt = (pathname: string): HTMLElement | undefined => {
  if (pathname === '/dommy') {
    return rendered(() => <DommyPage />);
  }
  const topic = docTopics.find((item) => pathname === `/dommy/docs/${item.slug}`);
  return topic && rendered(() => <DocsPage slug={topic.slug} />);
};

// many links lead to one page, so each is rendered once a test
const pages = new Map<string, HTMLElement | undefined>();

/** The page a link's path names, rendered; nothing for a path that is no page of these. */
const pageAt = (pathname: string): HTMLElement | undefined => {
  if (!pages.has(pathname)) {
    pages.set(pathname, renderedAt(pathname));
  }
  return pages.get(pathname);
};

/** The heading of the section and everything up to the next one. */
const section = (): Element[] => {
  const page = rendered(() => <DocsPage slug='advanced' />);
  const found: Element[] = [];
  for (let node = page.querySelector('article h2#limitations'); node; node = node.nextElementSibling) {
    if (found.length > 0 && node.matches('h2')) {
      break;
    }
    found.push(node);
  }
  return found;
};

const within = (nodes: Element[], selector: string): Element[] =>
  nodes.flatMap((node) => [...(node.matches(selector) ? [node] : []), ...node.querySelectorAll(selector)]);

const texts = (nodes: Element[], selector: string): string[] =>
  within(nodes, selector).map((node) => node.textContent ?? '');

const hrefs = (nodes: Element[]): string[] => within(nodes, 'a').map((link) => link.getAttribute('href') ?? '');

const speak = async (locale: 'en' | 'ru'): Promise<void> => {
  chooseLocale(locale);
  await textsLoaded();
};

// each link's page is rendered whole, which a loaded machine takes its time over
describe('limitations and pitfalls', { timeout: 20_000 }, () => {
  afterEach(() => {
    disposers.splice(0).forEach((dispose) => dispose());
    pages.clear();
    chooseLocale('en');
  });

  it.each([
    [
      'en',
      'Limitations and pitfalls',
      ['What dommy does not do', 'Values and elements', 'Branches, lists and lifetime'],
    ],
    ['ru', 'Ограничения и подводные камни', ['Чего нет в dommy', 'Значения и элементы', 'Ветки, списки и время жизни']],
  ] as const)('groups its items (%s)', async (locale, title, groups) => {
    await speak(locale);
    const shown = section();

    expect(texts(shown, 'h2')).toEqual([title]);
    expect(texts(shown, 'h3')).toEqual(groups);
  });

  it.each(['en', 'ru'] as const)('leads from every item to a place that exists (%s)', async (locale) => {
    await speak(locale);
    const shown = section();
    const items = within(shown, 'li');

    expect(items.length).toBeGreaterThan(0);
    expect(items.filter((item) => item.querySelector('a') === null)).toEqual([]);
    const broken = hrefs(shown).filter((href) => {
      const { pathname, hash } = new URL(href, location.origin);
      const page = pageAt(pathname);
      return !page || (hash !== '' && page.querySelectorAll(`[id='${hash.slice(1)}']`).length !== 1);
    });
    expect(broken).toEqual([]);
  });

  it.each(['en', 'ru'] as const)('names each link after the place it leads to (%s)', async (locale) => {
    await speak(locale);
    const links = within(section(), 'a');

    const named = links.map((link) => {
      const { pathname, hash } = new URL(link.getAttribute('href') ?? '', location.origin);
      const page = pageAt(pathname);
      const place = hash === '' ? page?.querySelector('h1') : page?.querySelector(`[id='${hash.slice(1)}']`);
      return (place?.matches('section') ? place.querySelector('h2') : place)?.textContent;
    });

    expect(links.map((link) => link.textContent)).toEqual(named);
  });

  it('leads to the same places in both languages', async () => {
    const english = hrefs(section());

    await speak('ru');

    expect(hrefs(section())).toEqual(english);
  });
});
