import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { stubDialogs } from '../testing/dom.testing';
import { renderPage } from './prerender';

const pageOf = (html: string): HTMLElement => new DOMParser().parseFromString(html, 'text/html').body;

describe('a page rendered ahead of time', () => {
  beforeAll(stubDialogs);

  afterEach(async () => {
    chooseLocale('en');
    await textsLoaded();
  });

  it('holds the header, the heading and the prose of its route', async () => {
    const made = pageOf(await renderPage('/dommy/docs/getting-started'));

    expect(made.querySelector('header nav')).not.toBeNull();
    expect(made.querySelector('main h1')?.textContent).toBe('Getting started');
    expect(made.querySelector('main pre code')?.textContent).toContain('@reely/dommy');
    expect(made.querySelector('footer')).not.toBeNull();
  });

  it('is written in the language chosen', async () => {
    chooseLocale('ru');
    await textsLoaded();

    const made = pageOf(await renderPage('/dommy/docs/getting-started'));

    expect(made.querySelector('main h1')?.textContent).toMatch(/[а-я]/i);
  });

  it('is the same every time, shuffles and timers and all', async () => {
    const made = await renderPage('/games/memory');
    const again = await renderPage('/games/memory');

    // the ids of the listings and dialogs count up across renders
    const unnumbered = (html: string): string => html.replace(/(source-(title|caption|listing)|modal)-\d+/g, '$1');
    expect(unnumbered(again)).toBe(unnumbered(made));
  });

  it('posts a split-flap figure as it rests, no tile caught turning', async () => {
    const made = pageOf(await renderPage('/dommy/docs/routing'));

    for (const figure of made.querySelectorAll('figcaption dd')) {
      const [tiles, whole] = [figure.querySelector('[aria-hidden]'), figure.querySelector('.visually-hidden')];
      whole && expect(tiles?.textContent?.trim()).toBe(whole.textContent);
    }
  });

  it('holds the listings the page loads with itself, not the words that stand in for them', async () => {
    const made = pageOf(await renderPage('/games/memory'));

    expect(made.querySelectorAll('main pre').length).toBeGreaterThan(5);
  });

  it('leaves no render behind', async () => {
    const running = vi.spyOn(window, 'clearInterval');

    await renderPage('/');

    expect(running).toHaveBeenCalled();
    expect(document.body.childNodes).toHaveLength(0);
    running.mockRestore();
  });

  it('closes on a phone what a narrow screen keeps folded, as the page is read', async () => {
    const made = pageOf(await renderPage('/dommy/docs/getting-started'));
    const fold = made.querySelector('details[data-closed-narrow]');

    expect(fold?.hasAttribute('open')).toBe(true);
    expect(fold?.nextElementSibling?.tagName).toBe('SCRIPT');
  });

  it('writes into the markup what a field holds', async () => {
    const made = pageOf(await renderPage('/colors'));

    expect(made.querySelector('input[type="color"]')?.getAttribute('value')).toMatch(/^#[0-9a-f]{6}$/);
  });
});
