/**
 * @vitest-environment jsdom
 * @vitest-environment-options {"runScripts": "dangerously"}
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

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

  it('tells the browser both schemes are drawn', () => {
    expect(head.querySelector('meta[name="color-scheme"]')?.getAttribute('content')).toBe('light dark');
  });
});
