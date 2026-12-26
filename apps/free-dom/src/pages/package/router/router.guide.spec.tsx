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

  it('shows the live demos, with and without dommy', () => {
    expect(host.querySelectorAll('#demos figure:not([data-diagram])')).toHaveLength(4);
  });

  it('speaks Russian once it is chosen, diagrams included', async () => {
    const english = host.querySelector('figure[data-diagram="click"] figcaption')?.textContent;

    chooseLocale('ru');
    await textsLoaded();

    expect(host.querySelector('figure[data-diagram="click"] figcaption')?.textContent).not.toBe(english);
    expect(contents()[0]?.textContent).toMatch(/\p{Script=Cyrillic}/u);
  });
});
