/**
 * @vitest-environment jsdom
 * @vitest-environment-options {"runScripts": "dangerously"}
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const template = readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8');
const script = new DOMParser().parseFromString(template, 'text/html').head.querySelectorAll('script:not([src])')[1];

// runs the page's own script as the browser does, over a file written in `lang`
const held = (lang: string, { search = '', kept, browser = 'en-US' }: Record<string, string> = {}): boolean => {
  const root = document.documentElement;
  delete root.dataset['pending'];
  root.lang = lang;
  history.replaceState(null, '', `/${search}`);
  kept === undefined ? localStorage.clear() : localStorage.setItem('reely.locale', kept);
  vi.spyOn(navigator, 'language', 'get').mockReturnValue(browser);
  const run = document.createElement('script');
  run.textContent = script?.textContent ?? '';
  document.head.append(run);
  run.remove();
  return root.dataset['pending'] !== undefined;
};

describe('the prerendered page before its script runs', () => {
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('marks its controls as not yet working, with a script to unmark them', () => {
    held('en');

    expect(document.documentElement.dataset['starting']).toBe('');
  });

  it('shows that on the controls of the page, after a moment a quick app never reaches', () => {
    const styles = readFileSync(resolve(import.meta.dirname, '../styles.css'), 'utf8');

    expect(styles).toMatch(
      /:root\[data-starting\] main :is\(button, input, select, textarea\) \{\s*cursor: progress;\s*animation: starting 1ms linear 400ms forwards;/
    );
  });

  it('is shown to a reader of its language', () => {
    expect(held('en')).toBe(false);
    expect(held('ru', { search: '?lang=ru' })).toBe(false);
    expect(held('ru', { browser: 'ru-RU' })).toBe(false);
  });

  it('is held back from a reader the app will show another language, not to flash', () => {
    expect(held('en', { browser: 'ru-RU' })).toBe(true);
    expect(held('en', { kept: JSON.stringify('ru') })).toBe(true);
  });

  it('follows the link over the choice, and the choice over the browser, as the app does', () => {
    expect(held('en', { search: '?lang=en', kept: JSON.stringify('ru') })).toBe(false);
    expect(held('en', { kept: JSON.stringify('en'), browser: 'ru-RU' })).toBe(false);
    expect(held('en', { kept: 'not JSON', browser: 'ru-RU' })).toBe(true);
  });

  it('is shown at last should the app never arrive', () => {
    vi.useFakeTimers();
    expect(held('en', { browser: 'ru-RU' })).toBe(true);
    vi.advanceTimersByTime(5000);

    expect(document.documentElement.dataset['pending']).toBeUndefined();
    vi.useRealTimers();
  });

  it.each(['wheel', 'pointerdown', 'keydown'])('records a reader who moves before the app starts: %s', (type) => {
    delete document.documentElement.dataset['moved'];
    held('en');

    dispatchEvent(new Event(type));

    expect(document.documentElement.dataset['moved']).toBe('');
  });

  it('does not count a move over a page still held back, which nobody could read', () => {
    held('en', { browser: 'ru-RU' });
    delete document.documentElement.dataset['moved'];

    dispatchEvent(new Event('wheel'));

    expect(document.documentElement.dataset['moved']).toBeUndefined();
  });
});
