import { mount } from '@reely/dommy';
import { noop } from '@reely/utils';

import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { typeInto } from '../testing/dom.testing';
import { ApiReference } from './api.reference';

import type { SitePackage } from '../site/site.packages';

describe('ApiReference', () => {
  let host: HTMLElement;
  let dispose: VoidFunction = noop;

  const open = (name: SitePackage, page = false): void => {
    host = document.createElement('div');
    dispose = mount(host, () => <ApiReference name={name} page={page} />);
  };

  const byId = (id: string): Element | null => host.querySelector(`[id="${id}"]`);
  const entry = (name: string): Element | null => byId(`api-${name}`);

  const hidden = (name: string): boolean => entry(name)?.closest('[hidden]') !== null;
  const types = (): HTMLDetailsElement | null => host.querySelector('details');
  const count = (): string | null | undefined => host.querySelector('[role="status"]')?.textContent;
  const filterBox = (): HTMLInputElement | null => host.querySelector('input[type="search"]');
  const groups = (): (string | null)[] => Array.from(host.querySelectorAll('h3'), (title) => title.textContent);

  afterEach(() => {
    dispose();
    chooseLocale('en');
    location.hash = '';
  });

  it('gives each export an anchor with its signature, summary and source', () => {
    open('signals');

    expect(entry('signal')?.querySelector('h4')?.textContent).toBe('signal');
    expect(entry('signal')?.querySelector('pre')?.textContent).toMatch(/^signal<T>\(.*\): Signal<T>$/);
    expect(entry('signal')?.querySelector('p')?.textContent).toMatch(/^A value that effects and computeds/);
    expect(entry('signal')?.querySelector('a')?.getAttribute('href')).toMatch(
      /^https:\/\/github\.com\/JsPowWow\/reely\/blob\/main\/packages\/signals\/src\/.+#L\d+$/
    );
    expect(host.querySelector('nav a[href="#api-signal"]')?.textContent).toBe('signal');
  });

  // speech input follows the words a reader sees, so the link's name has to hold them
  it.each(['en', 'ru'] as const)('names a source link with the word it shows, in %s', async (language) => {
    chooseLocale(language);
    await textsLoaded();
    open('signals');
    const link = entry('signal')?.querySelector('a');

    expect(link?.getAttribute('aria-label')).toContain(link?.textContent);
    expect(link?.getAttribute('aria-label')).toContain('signal');
  });

  it('lists the functions and values before the types, which stay folded', () => {
    open('signals');

    expect(groups()).toEqual(['Functions and values', 'Types 5']);
    expect(types()?.open).toBe(false);
    expect(types()?.querySelector('[id="api-Signal"] pre')?.textContent).toContain('interface Signal<T>');
    expect(host.querySelector('nav a[href="#api-Signal"]')).toBeNull();
  });

  // `main` is a tag factory, and the id of the page's own landmark
  it('gives no anchor an id the page uses, and no link an anchor that is missing', () => {
    open('dommy');
    const ids = Array.from(host.querySelectorAll('[id]'), (element) => element.id);
    const links = Array.from(host.querySelectorAll('a[href^="#"]'), (link) => link.getAttribute('href')?.slice(1));

    expect(ids.filter((id) => ['main', 'top', 'content'].includes(id))).toEqual([]);
    expect(new Set(ids).size).toBe(ids.length);
    expect(links.filter((id) => !ids.includes(id ?? ''))).toEqual([]);
    expect(entry('main')?.getAttribute('href')).toContain('github.com');
  });

  it('unfolds the types when the address names one of them', () => {
    location.hash = '#api-Signal';

    open('signals');

    expect(types()?.open).toBe(true);
  });

  it('groups the values of dommy by what they are for, each in its group', () => {
    open('dommy');

    expect(groups()).toEqual([
      'Elements',
      'Lists, conditions and async',
      'Signals',
      'Mount and setup',
      'Router',
      'Types 52',
    ]);
    const groupOf = (id: string): string | null | undefined =>
      entry(id)?.parentElement?.querySelector('h3')?.textContent;
    expect(['createElement', 'For', 'signal', 'mount', 'navigate'].map(groupOf)).toEqual(groups().slice(0, 5));
    expect(host.querySelector('nav a[href="#api-mount"]')).not.toBeNull();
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

  it('folds the tag factories into one entry that names them, each tag with its own anchor', () => {
    open('dommy');

    expect(entry('div')?.getAttribute('href')).toMatch(/tags\.predefined\.ts#L\d+$/);
    expect(entry('div')?.closest('article')?.id).toBe('tag-factories');
    expect(entry('circle')?.closest('article')?.id).toBe('tag-factories');
    expect(byId('tag-factories')?.querySelector('h4')?.textContent).toBe('Tag factories');
    expect(byId('tag-factories')?.querySelector('p')?.textContent).toMatch(/^A tag factory/);
    expect(host.querySelector('nav a[href="#tag-factories"]')).not.toBeNull();
    expect(host.querySelector('nav a[href="#api-div"]')).toBeNull();
  });

  it('adds nothing to an entry the source leaves without a description', () => {
    open('dommy');

    expect(entry('ShowProps')?.querySelector('p')).toBeNull();
  });

  it('heads a page of its own with an h1, its groups and entries a level below', () => {
    open('dommy', true);

    expect(host.querySelector('h1')?.textContent).toBe('@reely/dommy API');
    expect(entry('mount')?.querySelector('h3')?.textContent).toBe('mount');
  });

  it('labels and describes itself in Russian, and keeps the code from the source marked as English', async () => {
    open('signals');
    const summary = (): Element | null | undefined => entry('effect')?.querySelector('p');

    chooseLocale('ru');
    await textsLoaded();

    expect(host.querySelector('h3')?.textContent).toBe('Функции и значения');
    expect(host.querySelector('label')?.textContent).toBe('Фильтр по имени');
    expect(summary()?.textContent).toMatch(/^Запускает fn /);
    expect(summary()?.querySelector('code')?.textContent).toBe('fn');
    expect(summary()?.getAttribute('lang')).toBe('ru');
    expect(entry('effect')?.querySelector('pre')?.getAttribute('lang')).toBe('en');

    chooseLocale('en');

    expect(summary()?.textContent).toMatch(/^Runs fn now/);
    expect(summary()?.getAttribute('lang')).toBe('en');
  });

  describe('the filter', () => {
    const type = (value: string): void => typeInto(host, value);

    it('is a labelled search box that counts the names it shows', () => {
      open('signals');

      expect(host.querySelector(`label[for="${filterBox()?.id}"]`)?.textContent).toBe('Filter by name');
      expect(count()).toBe('Showing 15 of 15');
    });

    it('shows only the names that contain what is typed, in any case', () => {
      open('signals');

      type('SIGNAL');

      expect(hidden('signal')).toBe(false);
      expect(hidden('effect')).toBe(true);
      expect(count()).toMatch(/^Showing \d of 15$/);
      expect(host.querySelector('nav')?.hidden).toBe(true);
    });

    it('tells a reader who looks for context in dommy what to use instead, and only when nothing matches', () => {
      open('dommy');
      const absent = (): string => host.querySelector('[data-absent]')?.textContent ?? '';

      type('Context');
      const said = absent();
      type('signal');

      expect(said).toMatch(/^dommy has no context/);
      expect(absent()).toBe('');
    });

    it('unfolds the types a match is among, and folds them again', () => {
      open('signals');

      type('SignalOptions');
      expect(types()?.open).toBe(true);
      expect(hidden('signal')).toBe(true);

      type('');
      expect(types()?.open).toBe(false);
      expect(hidden('signal')).toBe(false);
    });

    it('narrows the tag factories to the tags that match', () => {
      open('dommy');

      type('div');

      expect(hidden('div')).toBe(false);
      expect(hidden('span')).toBe(true);
      expect(hidden('mount')).toBe(true);
    });

    it('says when nothing matches', () => {
      open('signals');

      type('zzz');

      expect(count()).toBe('Nothing matches “zzz”');
      expect(types()?.hidden).toBe(true);
    });

    it('is cleared by Escape', () => {
      open('signals');
      type('effect');

      filterBox()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

      expect(filterBox()?.value).toBe('');
      expect(hidden('signal')).toBe(false);
    });

    it('is left out of a package with few names', () => {
      open('logger');

      expect(filterBox()).toBeNull();
    });
  });
});
