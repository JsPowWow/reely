/**
 * @vitest-environment jsdom
 * @vitest-environment-options {"runScripts": "dangerously"}
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { stubDialogs } from '../testing/dom.testing';
import { renderPage } from './prerender';

const template = readFileSync(resolve(import.meta.dirname, '../../index.html'), 'utf8');
const head = new DOMParser().parseFromString(template, 'text/html').head;

// runs the page's own script as the browser does while it parses the head
const openedWith = (kept: string): string | undefined => {
  const root = document.documentElement;
  delete root.dataset['theme'];
  localStorage.setItem('reely.theme', kept);
  const script = document.createElement('script');
  script.textContent = head.querySelector('script:not([src])')?.textContent ?? '';
  document.head.append(script);
  script.remove();
  return root.dataset['theme'];
};

describe('the page before its first paint', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('takes the theme the reader chose, so the other one never flashes', () => {
    expect(openedWith(JSON.stringify('dark'))).toBe('dark');
    expect(openedWith(JSON.stringify('light'))).toBe('light');
  });

  it('leaves the theme to the system without a choice it can read', () => {
    expect(openedWith('null')).toBeUndefined();
    expect(openedWith('not JSON')).toBeUndefined();
  });

  it.each([
    { chosen: 'dark', system: false, pressed: 'true' },
    { chosen: 'light', system: true, pressed: 'false' },
    { chosen: undefined, system: true, pressed: 'true' },
    { chosen: undefined, system: false, pressed: 'false' },
  ])('presses the prerendered theme button: $chosen chosen, system dark $system', async (given) => {
    stubDialogs();
    const made = new DOMParser().parseFromString(await renderPage('/labs'), 'text/html');
    const written = made.querySelector('[data-theme-toggle]');
    const script = document.createElement('script');
    script.textContent = written?.nextElementSibling?.textContent ?? '';
    const button = document.body.appendChild(document.createElement('button'));
    Object.assign(document.defaultView ?? window, { matchMedia: () => ({ matches: given.system }) });
    given.chosen && (document.documentElement.dataset['theme'] = given.chosen);

    // what the browser does as it parses the page, over the root the head's script has marked
    document.body.append(script);

    expect(button.getAttribute('aria-pressed')).toBe(given.pressed);
    document.body.replaceChildren();
    delete document.documentElement.dataset['theme'];
  });

  it('tells the browser both schemes are drawn', () => {
    expect(head.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
  });
});
