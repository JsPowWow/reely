import { mount } from '@reely/dommy';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { HomePage } from './home.page';

import css from './home.module.css';

describe('HomePage', () => {
  let host: HTMLElement;
  let dispose: VoidFunction;

  beforeEach(() => {
    vi.useFakeTimers();
    host = document.createElement('div');
    dispose = mount(host, () => <HomePage />);
  });

  afterEach(() => {
    dispose();
    vi.useRealTimers();
    chooseLocale('en');
  });

  it('says what reely is, beside a live board', () => {
    expect(host.querySelector('h1')?.textContent).toBe('reely — small TypeScript packages, no dependencies');
    expect(host.querySelector('[role="table"]')?.getAttribute('aria-label')).toBe('Standings of a simulated race');
    expect(document.title).toBe('reely: small TypeScript packages, no dependencies');
  });

  it('leads to the packages, with what the build measured of them all', () => {
    const facts = Array.from(host.querySelectorAll('main dl dd'), (fact) => fact.textContent);

    expect(host.querySelector('a[href="#packages"]')?.textContent).toBe('Find your package');
    expect(facts.slice(0, 2)).toEqual(['13', '0']);
    expect(facts[2]).toMatch(/^\d\.\d kB$/);
  });

  it('names the packages that draw the board, each leading to its plate', () => {
    const credits = Array.from(host.querySelectorAll('a[href^="#package-"]'), (link) => link.getAttribute('href'));

    expect(credits).toEqual(['#package-signals', '#package-dommy', '#package-dommy-kit']);
    expect(credits.every((href) => host.querySelector(href ?? '') !== null)).toBe(true);
  });

  const plate = (name: string): HTMLElement => {
    const found = host.querySelector<HTMLElement>(`#package-${name}`);
    if (!found) {
      throw new Error(`No plate of ${name}`);
    }
    return found;
  };

  const namesWith = (mark: string | undefined): string[] =>
    Array.from(host.querySelectorAll(`#packages a.${mark}`), (link) => link.id.replace('package-', ''));

  it('draws a row per layer, every package on one plate, each opening its page', () => {
    const layers = Array.from(host.querySelectorAll('#packages ol > li'), (layer) => [
      layer.querySelector('h3')?.textContent,
      Array.from(layer.querySelectorAll('li > a'), (link) => link.getAttribute('href')),
    ]);

    expect(layers).toEqual([
      ['Layer 1', ['/basics']],
      ['Layer 2', ['/signals', '/emitter', '/logger', '/async', '/colors', '/strings']],
      ['Layer 3', ['/router', '/dommy-kit', '/queue', '/simple-store']],
      ['Layer 4', ['/dommy', '/state-machine']],
    ]);
    expect(host.querySelectorAll('#packages li > a')).toHaveLength(13);
    expect(plate('basics').textContent).toContain('Stands on its own');
    expect(plate('dommy').textContent).toContain('Built on @reely/basics, @reely/router, @reely/signals');
    expect(plate('dommy').textContent).toContain(' kB');
  });

  it('says each package in short on its plate, with what its size counts said once', () => {
    const summaries = Array.from(host.querySelectorAll('#packages li > a'), (link) => link.textContent ?? '');

    expect(plate('signals').textContent).toContain('Reactive values, computed and effects.');
    expect(plate('signals').textContent).toContain(' kB gzip');
    expect(summaries.join()).not.toContain('with what it uses');
    expect(host.querySelector('#packages > p')?.textContent).toContain('gzipped, with what a package uses');
  });

  it('comes to the board before what it is made with', () => {
    const board = host.querySelector('[role="table"]');
    const credit = host.querySelector('a[href="#package-signals"]');

    expect(board && credit && board.compareDocumentPosition(credit) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps the hint to point apart, for the style to leave it out where nothing hovers', () => {
    expect(host.querySelector(`#packages .${css.pointHint}`)?.textContent?.trim()).toBe(
      'Point at a package to see what it stands on.'
    );
  });

  it.each([
    ['pointing', 'pointerenter', 'pointerleave'],
    ['focus', 'focus', 'blur'],
  ])('marks what a package stands on and dims the rest, on %s', (_, enter, leave) => {
    plate('dommy').dispatchEvent(new Event(enter));

    expect(namesWith(css.below)).toEqual(['basics', 'signals', 'router']);
    expect(namesWith(css.pointed)).toEqual(['dommy']);
    expect(namesWith(css.dimmed)).toHaveLength(9);

    plate('dommy').dispatchEvent(new Event(leave));

    expect([css.below, css.pointed, css.dimmed].flatMap(namesWith)).toEqual([]);
  });

  it('speaks Russian once it is chosen', async () => {
    chooseLocale('ru');
    await textsLoaded();

    expect(host.querySelector('h1')?.textContent).toBe('reely — небольшие пакеты на TypeScript без зависимостей');
    expect(host.querySelector('#packages h2')?.textContent).toBe('Пакеты');
    expect(host.querySelector('#packages h3')?.textContent).toBe('Слой 1');
  });
});
