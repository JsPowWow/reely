import { mount } from '@reely/dommy';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { clickButton } from '../../testing/dom.testing';
import { DeliveryTracker } from './demos/delivery.tracker';
import { ExchangeRate, quoteDelay } from './demos/exchange.rate';
import { StopwatchSlot } from './demos/stopwatch';
import { DocsPage } from './docs.page';
import { docTopics } from './docs.topics';

// every page is mounted and disposed after its test, so no demo timer writes into a torn-down document
const disposers: VoidFunction[] = [];

const renderPage = (slug?: string): Element => {
  const host = document.createElement('div');
  disposers.push(mount(host, () => <DocsPage slug={slug} />));
  return host;
};

describe('docs', () => {
  afterEach(() => {
    disposers.splice(0).forEach((dispose) => dispose());
    chooseLocale('en');
  });

  it('walks a newcomer from an empty Vite project to the dev warnings and the common mistakes', async () => {
    const page = renderPage('getting-started');
    const headings = (): string[] =>
      Array.from(page.querySelectorAll('article h2'), (heading) => heading.textContent ?? '');
    const english = headings();

    chooseLocale('ru');
    await textsLoaded();

    expect(english.slice(-3)).toEqual(['From an empty Vite project', 'Turn on the warnings', 'Common mistakes']);
    expect(headings().slice(-3)).toEqual(['С пустого проекта Vite', 'Включите предупреждения', 'Частые ошибки']);
  });

  it('puts the logger install before the code that imports it', () => {
    const page = renderPage('getting-started');
    const listings = Array.from(page.querySelectorAll('article pre code'), (code) => code.textContent ?? '');
    const install = listings.findIndex((text) => text.includes('npm i -D @reely/logger'));

    expect(install).toBeGreaterThan(-1);
    expect(listings.findIndex((text) => text.includes("from '@reely/logger'"))).toBe(install + 1);
  });

  it('has a unique slug for every topic', () => {
    const slugs = docTopics.map((topic) => topic.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('leads from the deeper topics to the article about the Memory game', () => {
    const page = renderPage('testing');
    const deeper = page.querySelector('nav section[aria-label="Deeper"]');

    expect(deeper?.querySelector('li:last-child a')?.getAttribute('href')).toBe('/games/memory');
  });

  // the rail stands before the page in the document: a heading there would outrank the page's own
  it('starts the outline of a page at its title, not at a group of the rail', () => {
    const page = renderPage('advanced');

    expect(page.querySelector('h1, h2, h3, h4, h5, h6')?.tagName).toBe('H1');
  });

  describe('the rail on a phone or a tablet held upright', () => {
    const narrowQuery = '(max-width: 60em)';
    let screen = new EventTarget();
    const widthMatches = (matches: boolean): void => {
      screen = new EventTarget();
      vi.stubGlobal('matchMedia', (query: string) =>
        Object.assign(query === narrowQuery ? screen : new EventTarget(), { matches: query === narrowQuery && matches })
      );
    };
    const rail = (page: Element): [boolean | undefined, string | null | undefined] => {
      const fold = page.querySelector<HTMLDetailsElement>('nav details');
      return [fold?.open, fold?.querySelector('summary')?.textContent];
    };

    afterEach(() => vi.unstubAllGlobals());

    it('is one closed disclosure that counts the topics and names the current one, in either language', async () => {
      widthMatches(true);
      const page = renderPage('lists');
      const folded = rail(page);

      chooseLocale('ru');
      await textsLoaded();

      expect(folded).toEqual([false, `All topics (${docTopics.length}) · Keyed lists`]);
      expect(rail(page)[1]).toBe(`Все темы (${docTopics.length}) · Списки с ключами`);
      // and the game's article beside the deeper topics
      expect(page.querySelectorAll('nav details li a')).toHaveLength(docTopics.length + 1);
    });

    it('names no topic on a page that has none', () => {
      widthMatches(true);

      expect(rail(renderPage('nope'))).toEqual([false, `All topics (${docTopics.length})`]);
    });

    it('stands open where the page is wide, and follows the width', () => {
      widthMatches(false);
      const page = renderPage('lists');
      const wide = rail(page)[0];

      screen.dispatchEvent(Object.assign(new Event('change'), { matches: true }));

      expect([wide, rail(page)[0]]).toEqual([true, false]);
    });
  });

  it('scrolls the rail to a current topic that starts below the screen', () => {
    vi.useFakeTimers();
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 2000, 200, 44));
    const host = document.body.appendChild(document.createElement('div'));
    disposers.push(mount(host, () => <DocsPage slug='performance' />));

    vi.advanceTimersByTime(0);

    expect(host.querySelector('nav a[href="/dommy/docs/performance"]')?.closest('nav')?.scrollTop).toBeGreaterThan(0);
    host.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  describe('DocsPage', () => {
    it('opens at getting started and marks it as the current topic', () => {
      const page = renderPage();

      expect(page.querySelector('h1')?.textContent).toBe('Getting started');
      expect(page.querySelector('nav a[href="/dommy/docs/getting-started"]')?.getAttribute('aria-current')).toBe(
        'page'
      );
      expect(document.title).toBe('Getting started | reely docs');
    });

    it('shows a topic with its live demo, its source and its details', () => {
      const page = renderPage('conditions');

      expect(page.querySelector('figure button')?.textContent).toBe('Next stop');
      expect(page.querySelector('pre')?.textContent).toContain('<Show');
      expect(page.querySelector('pre')?.textContent).toContain('when={deliveredAt}');
      expect(page.querySelector('article h2')?.textContent).toBe('The props');
    });

    it('links the neighbouring topics, and ends with reely evolution', () => {
      const signals = renderPage('signals');
      const last = renderPage(docTopics.at(-1)?.slug);

      expect(signals.querySelector('a[rel="prev"]')?.getAttribute('href')).toBe('/dommy/docs/components');
      expect(signals.querySelector('a[rel="next"]')?.getAttribute('href')).toBe('/dommy/docs/bindings');
      expect(last.querySelector('a[rel="next"]')).toBeNull();
      expect(last.querySelector('footer a[href="/dommy/evolution"]')).not.toBeNull();
    });

    it('speaks Russian once it is chosen, and keeps the demo as the reader left it', async () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <DocsPage slug='conditions' />);
      clickButton(host, 'Next stop');
      const branch = host.querySelector('figure p');

      chooseLocale('ru');
      await textsLoaded();

      expect(host.querySelector('h1')?.textContent).toBe('Условный показ');
      expect(host.querySelector('article h2')?.textContent).toBe('Пропсы');
      expect(host.querySelector('nav section p')?.textContent).toBe('Начало');
      expect(host.querySelector('a[rel="prev"]')?.textContent).toBe('Назад: Списки с ключами');
      expect(document.title).toBe('Условный показ | документация reely');
      expect(host.querySelector('figure p')).toBe(branch);
      expect(branch?.textContent).toBe('Заказ в пути, осталось 4 остановки');

      chooseLocale('en');
      expect(host.querySelector('h1')?.textContent).toBe('Conditions');
      dispose();
    });

    it('keeps the advanced demos as the reader left them when the language changes', async () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <DocsPage slug='advanced' />);
      clickButton(host, 'Shoot');
      clickButton(host, 'Take damage');
      const runs = host.querySelector('[data-runs]');

      chooseLocale('ru');
      await textsLoaded();

      expect(host.querySelector('article h2')?.textContent).toBe('Как всё выполняется');
      expect(host.querySelector('[data-runs]')).toBe(runs);
      expect(runs?.textContent).toBe('2');

      chooseLocale('en');
      expect(host.querySelector('[data-runs]')).toBe(runs);
      dispose();
    });

    it('explains an unknown topic and links to the first one instead of rendering a demo', () => {
      const page = renderPage('nope');

      expect(page.querySelector('h1')?.textContent).toBe('There is no topic “nope”');
      expect(page.querySelector('main a[href="/dommy/docs/getting-started"]')).not.toBeNull();
      expect(page.querySelector('figure')).toBeNull();
    });
  });

  describe('demo "conditions"', () => {
    const renderDemo = (): Element => {
      const host = document.createElement('div');
      host.append(<DeliveryTracker />);
      return host;
    };

    it('updates the stops inside the shown branch without rebuilding it', () => {
      const demo = renderDemo();
      const branch = demo.querySelector('p');

      clickButton(demo, 'Next stop');

      expect(branch?.textContent).toBe('Out for delivery, 4 stops away');
      expect(demo.querySelector('p')).toBe(branch);
    });

    it('stops at the last stop before the door', () => {
      const demo = renderDemo();

      for (let stop = 0; stop < 4; stop++) {
        clickButton(demo, 'Next stop');
      }

      expect(demo.querySelector('p')?.textContent).toBe('Out for delivery, 2 stops away');
      expect(
        Array.from(demo.querySelectorAll('button')).find((item) => item.textContent === 'Next stop')?.disabled
      ).toBe(true);
    });

    it('swaps the branch when the parcel is delivered, and back for another', () => {
      const demo = renderDemo();

      clickButton(demo, 'Next stop');
      clickButton(demo, 'Deliver');
      const delivered = demo.querySelector('p')?.textContent;
      clickButton(demo, 'Send another');

      expect(delivered).toBe('Delivered at 14:32');
      expect(demo.querySelector('p')?.textContent).toBe('Out for delivery, 5 stops away');
    });
  });

  describe('demo "lists"', () => {
    it('keeps the demo of the lists topic as the reader left it when the language changes', async () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <DocsPage slug='lists' />);
      clickButton(host, 'Re-run web');
      const keyed = host.querySelector('[data-part="keyed"]');

      chooseLocale('ru');
      await textsLoaded();

      expect(host.querySelector('article h2:last-of-type')?.textContent).toBe('Новый объект под тем же ключом');
      expect(host.querySelector('[data-part="keyed"]')).toBe(keyed);
      expect(keyed?.textContent).toContain('выкатка прошла');
      dispose();
    });
  });

  describe('demo "testing"', () => {
    it('adds a ticket to the total, beside the test of the view', () => {
      const page = renderPage('testing');

      clickButton(page, 'Add a ticket');

      expect(page.querySelector('figure p')?.textContent).toBe('Tickets: 2, total €24');
      expect(page.querySelector('article')?.textContent).toContain('subscriberCount(tickets)');
    });
  });

  it('shows search bound to the address beside its routes, linked with the debounced recipe both ways', () => {
    const routing = renderPage('routing');
    const advanced = renderPage('advanced');
    const linked = (page: Element, target: string): boolean =>
      page.querySelector(`article a[href$="${target}"]`) !== null;

    expect(routing.querySelector('#url-search')).not.toBeNull();
    expect(routing.querySelector('article')?.textContent).toContain("keep={['q']}");
    expect(linked(routing, '/advanced#search')).toBe(true);
    expect(linked(advanced, '/routing#url-search')).toBe(true);
  });

  it('shows how a routed page is tested, and installs what its tests import', () => {
    const article = renderPage('testing').querySelector('article')?.textContent;

    expect(article).toContain('npm i -D vitest jsdom @reely/signals');
    expect(article).toContain('vitest.config.mjs');
    expect(article).toContain('<App />');
    expect(article).toContain('https://reely.invalid');
  });

  describe('demo "async"', () => {
    const shown = (root: Element): string | null | undefined => root.querySelector('p')?.textContent;

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('shows the bank at work, then the rate', async () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <ExchangeRate />);
      const idle = shown(host);

      clickButton(host, 'Refresh the rate');
      const asking = shown(host);
      await vi.advanceTimersByTimeAsync(quoteDelay);

      expect([idle, asking, shown(host)]).toEqual([
        'EUR to USD: not loaded yet',
        'Asking the bank…',
        '1 EUR = 1.084 USD',
      ]);
      dispose();
    });

    it('drops the request a newer one replaced, shows a failed request, and the retry', async () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <ExchangeRate />);

      clickButton(host, 'Refresh the rate');
      await vi.advanceTimersByTimeAsync(quoteDelay);
      clickButton(host, 'Refresh the rate');
      clickButton(host, 'Refresh the rate');
      await vi.advanceTimersByTimeAsync(quoteDelay);
      const failed = shown(host);
      clickButton(host, 'Refresh the rate');
      await vi.advanceTimersByTimeAsync(quoteDelay);

      expect(failed).toBe('The bank timed out. Refresh again.');
      expect(shown(host)).toBe('1 EUR = 1.089 USD');
      expect(host.querySelectorAll('p')).toHaveLength(1);
      dispose();
    });

    it('keeps the last rate up while it refreshes, once asked to', async () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <ExchangeRate />);

      clickButton(host, 'Refresh the rate');
      await vi.advanceTimersByTimeAsync(quoteDelay);
      const keep = host.querySelector<HTMLInputElement>('input[type="checkbox"]');
      if (keep) {
        keep.checked = true;
        keep.dispatchEvent(new Event('change'));
      }
      await vi.advanceTimersByTimeAsync(quoteDelay);
      clickButton(host, 'Refresh the rate');
      const refreshing = shown(host);
      await vi.advanceTimersByTimeAsync(quoteDelay);

      expect(refreshing).toBe('1 EUR = 1.084 USD');
      expect(shown(host)).toBe('1 EUR = 1.086 USD');
      dispose();
    });
  });

  describe('demo "lifecycle"', () => {
    const timers = (root: Element): string | undefined => root.querySelector('p')?.textContent?.split(': ')[1];

    beforeEach(() => {
      vi.useFakeTimers();
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('runs the stopwatch while it is mounted, and stops its timer on unmount', () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <StopwatchSlot />);

      clickButton(host, 'Mount a stopwatch');
      vi.advanceTimersByTime(1000);
      const shown = host.querySelector('output')?.textContent;
      const running = timers(host);
      clickButton(host, 'Stop and unmount');

      expect(shown).toBe('1.0');
      expect(running).toBe('1');
      expect(timers(host)).toBe('0');
      expect(host.querySelector('output')).toBeNull();
      expect(vi.getTimerCount()).toBe(0);
      dispose();
    });

    it('stops a running stopwatch when the page is taken down', () => {
      const host = document.createElement('div');
      const dispose = mount(host, () => <StopwatchSlot />);

      clickButton(host, 'Mount a stopwatch');
      dispose();

      expect(vi.getTimerCount()).toBe(0);
    });
  });
});
