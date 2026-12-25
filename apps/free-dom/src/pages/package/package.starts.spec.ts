import { vi } from 'vitest';

import { lineText } from '../../highlight/source.regions';
import { sitePackages } from '../../site/site.packages';
import { startSources } from './package.starts';

import type { SitePackage } from '../../site/site.packages';

const modules = import.meta.glob('./starts/*.ts');
const texts = import.meta.glob<string>('./starts/*.ts', { query: '?raw', import: 'default', eager: true });

const fileOf = (name: SitePackage): string => `./starts/${name}.start.ts`;

const run = async (name: SitePackage): Promise<void> => {
  await modules[fileOf(name)]?.();
};

const shown = (): string => document.body.textContent ?? '';

const click = (): void => document.querySelector('button')?.click();

// what a reader sees after pasting each snippet into an empty page
const proofs: Record<SitePackage, () => void | Promise<void>> = {
  basics: () => expect(shown()).toBe('Add ?name=Ada to the address'),
  signals: () => {
    click();
    expect(shown()).toBe('2 tickets: €25');
  },
  router: async () => {
    await vi.waitFor(() => expect(document.querySelector('main')?.textContent).toBe('Inbox'));
    document.querySelector('a')?.click();
    await vi.waitFor(() => expect(document.querySelector('main')?.textContent).toBe('Message 7'));
  },
  dommy: () => {
    click();
    expect(shown()).toBe('Like 1');
  },
  'dommy-kit': () => expect(shown()).toBe('Visit 1'),
  emitter: () => expect(shown()).toBe('Mia: Running late'),
  queue: () => vi.waitFor(() => expect(shown()).toBe('a.png b.png c.png')),
  'state-machine': () => {
    click();
    expect(shown()).toBe('open');
  },
  'simple-store': () => {
    click();
    expect(shown()).toBe('Volume 50');
  },
  logger: () => expect(vi.mocked(console.info)).toHaveBeenCalledWith('[checkout]', 'cart restored'),
  async: () => expect(shown()).toBe('Loaded on attempt 3'),
  colors: () => expect(document.querySelector('button')?.style.background).not.toBe(''),
  strings: () => expect(shown()).toBe('/blog/10-tips-for-remote-work'),
};

describe('copy-ready starts', () => {
  beforeEach(() => {
    vi.spyOn(console, 'info').mockImplementation(() => undefined);
    // the router's move scrolls to the top, which jsdom only reports as missing
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    document.body.replaceChildren();
  });

  it.each(sitePackages)('@reely/%s: imports only what `npm i` installs, with nothing left out', (name) => {
    const text = texts[fileOf(name)] ?? '';
    const imported = [...text.matchAll(/from '([^']+)'/g)].map(([, from]) => from);
    expect(imported).toEqual([`@reely/${name}`]);
    expect(text).not.toMatch(/\bdeclare\b|…|\.\.\./);
    expect(startSources[name].map(lineText).join('\n')).toBe(text.trimEnd());
  });

  it.each(sitePackages)('@reely/%s: runs as pasted', async (name) => {
    await run(name);
    await proofs[name]();
  });
});
