import { isSomeFunction } from '@reely/utils';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { siteRoutes } from '../../routing/routes';
import { flushMutations, mounted, readWrites, stubDialogs } from '../../testing/dom.testing';
import * as sources from './memory/memory.sources';
import { MemoryPage } from './memory.page';

import type { Mounted } from '../../testing/dom.testing';

const texts = (root: ParentNode, selector: string): (string | null)[] =>
  Array.from(root.querySelectorAll(selector), (node) => node.textContent);

const pages: Mounted[] = [];
const open = (): Mounted => {
  const page = mounted(() => <MemoryPage sources={sources} />);
  pages.push(page);
  return page;
};

describe('memory page', () => {
  beforeAll(stubDialogs);
  afterEach(() => {
    chooseLocale('en');
    pages.splice(0).forEach((page) => page.dispose());
  });

  it('opens on the game under its write board, then tells how it is built', async () => {
    const page = open();

    expect(document.title).toBe('Memory game, built step by step | reely');
    expect(document.head.querySelector('meta[name="description"]')?.getAttribute('content')).toMatch(/^A memory game/);
    expect(page.host.querySelector('header a[href="/games/memory"]')?.getAttribute('aria-current')).toBe('true');
    expect(page.host.querySelectorAll('figure [role="grid"] button')).toHaveLength(16);
    expect(page.host.querySelector('article h2')?.textContent).toBe('How the game is built');
    expect(texts(page.host, 'article section h3')).toEqual([
      'Step 1. Rules first, screen later',
      'Step 2. Keep the state in one place',
      'Step 3. Give each moment of the game a name',
      'Step 4. Let time live outside',
      'Step 5. A card is a button and a bit of CSS',
      'Step 6. The best ten',
      'Step 7. Use the dialog the browser already has',
      'What we ended up with',
    ]);
    expect(
      Array.from(page.host.querySelectorAll('main > section:first-child li a'), (link) => link.getAttribute('href'))
    ).toEqual(['/state-machine', '/signals', '/dommy', '/dommy-kit', '/logger']);
  });

  it('counts the game, not the code that just ran under it', async () => {
    const page = open();
    const writes = (): string[] => readWrites(page.host.querySelector('figure') ?? page.host).slice(1);
    const details = page.host.querySelector('figure details');
    await flushMutations();

    details?.setAttribute('open', '');
    details?.dispatchEvent(new Event('toggle'));
    // the listing comes through a dynamic import, which a loaded machine takes over a second to load
    await vi.waitFor(() => expect(details?.querySelector('pre')).not.toBeNull(), { timeout: 4000 });
    await flushMutations();
    const afterOpening = writes();
    page.host.querySelector<HTMLButtonElement>('figure [role="grid"] button')?.click();
    await flushMutations();

    expect(afterOpening).toEqual(['0', '0', '0', '0']);
    expect(writes().some((count) => count !== '0')).toBe(true);
  });

  it('counts nothing for the focus moving over the board', async () => {
    const page = open();
    document.body.append(page.host);
    const writes = (): string[] => readWrites(page.host.querySelector('figure') ?? page.host).slice(1);
    const card = page.host.querySelector<HTMLButtonElement>('figure [role="grid"] button');
    await flushMutations();

    card?.focus();
    card?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    await flushMutations();

    expect(document.activeElement?.getAttribute('tabindex')).toBe('0');
    expect(document.activeElement).not.toBe(card);
    expect(writes()).toEqual(['0', '0', '0', '0']);
    page.host.remove();
  });

  it('lists its chapters above them, each a link to its section', async () => {
    const page = open();
    const links = (): HTMLAnchorElement[] => Array.from(page.host.querySelectorAll('article nav a'));
    const titles = (): (string | null)[] => texts(page.host, 'article section h3');

    expect(links().map((link) => link.getAttribute('href'))).toEqual(
      Array.from(page.host.querySelectorAll('article section'), (section) => `/games/memory#${section.id}`)
    );
    expect(links().map((link) => link.textContent)).toEqual(titles());
    expect(page.host.querySelector('article nav')?.getAttribute('aria-label')).toBe('Chapters');

    chooseLocale('ru');
    await textsLoaded();

    expect(links()[0]?.textContent).toBe('Шаг 1. Сначала правила, экран потом');
    expect(links().map((link) => link.textContent)).toEqual(titles());
    expect(page.host.querySelector('article nav')?.getAttribute('aria-label')).toBe('Главы');
  });

  it('quotes real code in every snippet', () => {
    const page = open();

    const panes = Array.from(page.host.querySelectorAll('article pre'));
    expect(panes).toHaveLength(15);
    expect(panes.filter((pane) => (pane.textContent ?? '').trim().length < 40)).toEqual([]);
    expect(panes.some((pane) => /#(end)?region/.test(pane.textContent ?? ''))).toBe(false);
    expect(
      panes.some((pane) => /initial: 'ready'[\s\S]*wrongPair[\s\S]*won[\s\S]*logger/.test(pane.textContent ?? ''))
    ).toBe(true);
    expect(page.host.querySelector('article svg[role="img"]')?.getAttribute('aria-label')).toBeTruthy();
  });

  // a listing that came later would push away the place a link, a reload or the way back had put on screen
  it('holds every listing as soon as its route shows it, so the reader is not moved off a place in it', async () => {
    const route = await siteRoutes('/games/memory');
    if (!isSomeFunction(route)) throw new Error('No memory page');

    const page = mounted(() => <>{route()}</>);
    pages.push(page);

    expect(page.host.querySelectorAll('article pre')).toHaveLength(15);
  });

  it('speaks Russian once it is chosen, and keeps the game as the reader left it', async () => {
    const page = open();
    const first = page.host.querySelector<HTMLButtonElement>('figure [role="grid"] button');
    first?.click();

    chooseLocale('ru');
    await textsLoaded();

    expect(document.title).toBe('Мемори, шаг за шагом | reely');
    expect(page.host.querySelector('h1')?.textContent).toBe('Мемори');
    expect(page.host.querySelector('figure [role="grid"] button')).toBe(first);
    expect(first?.dataset['side']).toBe('up');
    expect(page.host.querySelector('article h2')?.textContent).toBe('Как устроена игра');
    expect(page.host.querySelectorAll('article pre')).toHaveLength(15);
  });

  // inline code keeps to one line unless marked: this one is wider than a narrow phone
  it.each(['en', 'ru'] as const)('lets the long snippet of the story wrap, in %s', async (lang) => {
    chooseLocale(lang);
    await textsLoaded();
    const page = open();

    const long = texts(page.host, 'article :not(pre) > code').filter((code) => (code ?? '').length > 24);
    expect(long).toContain('sort(() => Math.random() - 0.5)');
    expect(texts(page.host, 'article :not(pre) > code.wraps')).toEqual(long);
  });

  it('keeps the best ten in localStorage, where a reload finds them', () => {
    localStorage.clear();
    const page = open();
    const cards = Array.from(page.host.querySelectorAll<HTMLButtonElement>('figure [role="grid"] button'));
    const faces = cards.map((card) => card.querySelector('[class*="name"]')?.textContent);
    cards.forEach(
      (card, place) =>
        card.dataset['side'] === 'down' &&
        [card, cards[faces.indexOf(faces[place], place + 1)]].forEach((one) => one?.click())
    );

    expect(JSON.parse(localStorage.getItem('reely.memory.leaderboard') ?? '[]')).toEqual([
      { moves: 8, at: expect.any(Number), time: expect.any(Number) },
    ]);
  });

  it('takes its description away when the page goes', () => {
    open();

    pages.splice(0).forEach((page) => page.dispose());

    expect(document.head.querySelector('meta[name="description"]')).toBeNull();
  });
});
