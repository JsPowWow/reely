import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { mount } from '@reely/dommy';
import { noop } from '@reely/utils';

import { chooseLocale } from '../../../i18n/locale';
import { textsLoaded } from '../../../i18n/localized';
import { PackagePage } from '../package.page';
import { routerExamples } from '../router.examples';
import { RouterGuide } from './router.guide';

const readme = readFileSync(resolve(import.meta.dirname, '../../../../../../packages/router/README.md'), 'utf8');

// the anchor GitHub gives a heading
const anchors = readme
  .split('\n')
  .filter((line) => /^##+ /.test(line))
  .map((line) =>
    line
      .replace(/^#+ /, '')
      .toLowerCase()
      .replace(/[^\p{L}\p{N} -]/gu, '')
      .replaceAll(' ', '-')
  );

describe('the router page', () => {
  let host: HTMLElement;
  let dispose: VoidFunction = noop;

  beforeEach(() => {
    host = document.createElement('div');
    dispose = mount(host, () => <PackagePage name='router' examples={routerExamples} Guide={RouterGuide} />);
  });

  afterEach(() => {
    dispose();
    chooseLocale('en');
  });

  const contents = (): HTMLAnchorElement[] =>
    Array.from(host.querySelectorAll<HTMLAnchorElement>('nav[data-contents] a'));

  it('lists its topics, each link leading to a place on the page', () => {
    const targets = contents().map((link) => link.getAttribute('href') ?? '');

    expect(targets).toContain('#start');
    expect(targets).toContain('#server');
    expect(targets.filter((target) => host.querySelector(`[id='${target.slice(1)}']`) === null)).toEqual([]);
  });

  it('starts with a whole app, with and without dommy', () => {
    const captions = Array.from(host.querySelectorAll('#start [id^="source-caption-"]'), (each) => each.textContent);

    expect(captions).toEqual(['main.ts', 'main.tsx']);
  });

  it('draws each diagram as a figure with a title and a text alternative', () => {
    const figures = Array.from(host.querySelectorAll('figure[data-diagram]'));

    expect(figures.map((figure) => figure.getAttribute('data-diagram'))).toEqual([
      'click',
      'params',
      'address',
      'shared',
    ]);
    for (const figure of figures) {
      expect(figure.querySelector('figcaption')?.textContent).not.toBe('');
      expect(figure.querySelector('[data-alternative]')?.textContent.length).toBeGreaterThan(80);
      expect(figure.querySelector('[data-picture]')?.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('points only at sections the README has', () => {
    const links = Array.from(host.querySelectorAll<HTMLAnchorElement>('a[href*="packages/router#"]'), (link) =>
      link.hash.slice(1)
    );

    expect(links.length).toBeGreaterThan(5);
    expect(links.filter((hash) => hash !== 'readme' && !anchors.includes(hash))).toEqual([]);
  });

  it('leads back to the contents from the end of every section, in either language', async () => {
    const sections = host.querySelectorAll('main h2').length;
    const back = (): HTMLAnchorElement[] => Array.from(host.querySelectorAll('a[href="#contents"]'));

    expect(sections).toBeGreaterThan(10);
    expect(back()).toHaveLength(sections);
    expect(host.querySelector('#contents[data-contents]')).not.toBeNull();

    chooseLocale('ru');
    await textsLoaded();

    expect(back()[0]?.textContent).toMatch(/\p{Script=Cyrillic}/u);
  });

  describe('its live demos', () => {
    const demos = (): HTMLDetailsElement[] => Array.from(host.querySelectorAll('#demos details[id^="demo-"]'));
    const figures = (): Element[] => Array.from(host.querySelectorAll('#demos figure:not([data-diagram])'));
    const opened = (): boolean[] => demos().map((demo) => demo.open);
    const summaryOf = (id: string): HTMLElement | null => host.querySelector(`#demo-${id} > summary`);

    afterEach(() => {
      history.replaceState(null, '', '/');
    });

    it('are all closed, each telling its title and one line, with no demo mounted', () => {
      expect(demos().map((demo) => demo.id)).toEqual([
        'demo-router',
        'demo-routerGuard',
        'demo-routerHelp',
        'demo-routerKeep',
      ]);
      expect(opened()).toEqual([false, false, false, false]);
      expect(summaryOf('router')?.querySelector('h3')?.textContent).toContain('mail client');
      expect(summaryOf('router')?.querySelector('[data-shows]')?.textContent).toContain('without dommy');
      expect(figures()).toEqual([]);
    });

    it('mounts a demo when its summary is clicked, once, however often it is closed and opened', async () => {
      summaryOf('router')?.click();
      await vi.waitFor(() => expect(figures()).toHaveLength(1));
      const [figure] = figures();

      summaryOf('router')?.click();
      await vi.waitFor(() => expect(opened()[0]).toBe(false));
      summaryOf('router')?.click();
      await vi.waitFor(() => expect(opened()[0]).toBe(true));

      expect(figures()).toEqual([figure]);
    });

    it.each(['#demo-routerHelp', '#routerHelp-title'])('opens the demo the address names by %s', (hash) => {
      history.replaceState(null, '', hash);
      dispose();
      dispose = mount(host, () => <PackagePage name='router' examples={routerExamples} Guide={RouterGuide} />);

      expect(opened()).toEqual([false, false, true, false]);
      expect(figures()).toHaveLength(1);
    });

    it.each(['hashchange', 'popstate'])('opens the demo a move on the page names, told by %s', (type) => {
      history.replaceState(null, '', '#demo-routerKeep');
      window.dispatchEvent(new Event(type));

      expect(opened()).toEqual([false, false, false, true]);
      expect(figures()).toHaveLength(1);
    });

    it('keeps the headings of the demo apps under the headings of their examples', async () => {
      demos().forEach((demo) => demo.querySelector('summary')?.click());

      await vi.waitFor(() => expect(host.querySelectorAll('#demos figure h4').length).toBeGreaterThanOrEqual(3));
      expect(figures()).toHaveLength(4);
      expect(host.querySelectorAll('#demos figure :is(h1, h2, h3)')).toHaveLength(0);
    });

    it('says inside each demo, out of its summary, why its links open nothing in a new tab', () => {
      const notes = demos().map((demo) => demo.querySelector('[data-new-tab]'));

      expect(notes.map((note) => note?.closest('summary'))).toEqual([null, null, null, null]);
      expect(notes[0]?.textContent).toContain('new tab');
    });
  });

  it('folds the long listings of its topics, and shows the program to paste whole', () => {
    const folded = (id: string): number => host.querySelectorAll(`#${id} button[aria-controls]`).length;

    expect([folded('address'), folded('server'), folded('tests'), folded('start')]).toEqual([1, 1, 1, 0]);
  });

  it('speaks Russian once it is chosen, diagrams included', async () => {
    const english = host.querySelector('figure[data-diagram="click"] figcaption')?.textContent;

    chooseLocale('ru');
    await textsLoaded();

    expect(host.querySelector('figure[data-diagram="click"] figcaption')?.textContent).not.toBe(english);
    expect(contents()[0]?.textContent).toMatch(/\p{Script=Cyrillic}/u);
  });
});
