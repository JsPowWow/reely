import { mount } from '@reely/dommy';
import { noop } from '@reely/utils';

import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { ApiReference } from './api.reference';

import type { SitePackage } from '../site/site.packages';

describe('ApiReference', () => {
  let host: HTMLElement;
  let dispose: VoidFunction = noop;

  const open = (name: SitePackage): void => {
    host = document.createElement('div');
    dispose = mount(host, () => <ApiReference name={name} />);
  };

  const entry = (id: string): Element | null => host.querySelector(`[id="${id}"]`);

  afterEach(() => {
    dispose();
    chooseLocale('en');
  });

  it('gives each export an anchor with its signature, summary and source', () => {
    open('signals');

    expect(entry('signal')?.querySelector('h4')?.textContent).toBe('signal');
    expect(entry('signal')?.querySelector('pre')?.textContent).toMatch(/^signal<T>\(.*\): Signal<T>$/);
    expect(entry('signal')?.querySelector('p')?.textContent).toMatch(/^A value that effects and computeds/);
    expect(entry('signal')?.querySelector('a')?.getAttribute('href')).toMatch(
      /^https:\/\/github\.com\/JsPowWow\/reely\/blob\/main\/packages\/signals\/src\/.+#L\d+$/
    );
    expect(host.querySelector('nav a[href="#signal"]')?.textContent).toBe('signal');
  });

  it('lists the functions and values before the types', () => {
    open('signals');

    const groups = Array.from(host.querySelectorAll('h3'), (title) => title.textContent);

    expect(groups).toEqual(['Functions and values', 'Types']);
    expect(entry('Signal')?.querySelector('pre')?.textContent).toContain('interface Signal<T>');
  });

  it('writes the code of a summary as code', () => {
    open('signals');

    expect(entry('effect')?.querySelector('p code')?.textContent).toBe('fn');
  });

  it('says which subpath an export is imported from', () => {
    open('dommy');

    expect(entry('Router')?.textContent).toContain('from @reely/dommy/router');
    expect(entry('mount')?.textContent).not.toContain('from @reely');
  });

  it('folds the tag factories into one entry per factory type, each tag with its own anchor', () => {
    open('dommy');

    expect(entry('div')?.getAttribute('href')).toMatch(/tags\.predefined\.ts#L\d+$/);
    expect(entry('div')?.closest('article')?.id).toBe('each-DOMElementFactoryFunction');
    expect(entry('div')?.closest('article')?.querySelector('p')?.textContent).toMatch(/^A tag factory/);
    expect(host.querySelector('nav a[href="#each-DOMElementFactoryFunction"]')).not.toBeNull();
    expect(host.querySelector('nav a[href="#div"]')).toBeNull();
  });

  it('labels itself in Russian, and keeps the words from the source marked as English', async () => {
    open('signals');

    chooseLocale('ru');
    await textsLoaded();

    expect(host.querySelector('h3')?.textContent).toBe('Функции и значения');
    expect(entry('signal')?.querySelector('p')?.getAttribute('lang')).toBe('en');
    expect(entry('signal')?.querySelector('pre')?.getAttribute('lang')).toBe('en');
  });
});
