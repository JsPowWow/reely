import { mount } from '@reely/dommy';
import { noop } from '@reely/utils';

import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { pointing } from './demo.pointing';
import { lineBeyond } from './source.beyond';
import { SourceView } from './source.view';

import type { SourceLines } from '../highlight/source.types';

const row = (line: number, top: number): { line: number; top: number; bottom: number } => ({
  line,
  top,
  bottom: top + 20,
});

describe('lineBeyond', () => {
  it('is nothing while a lit line is on the screen', () => {
    expect(lineBeyond([row(1, -100), row(2, 300), row(3, 900)], 800)).toBeNull();
  });

  it('is nothing with no line lit, or lines that are not laid out', () => {
    expect(lineBeyond([], 800)).toBeNull();
    expect(lineBeyond([{ line: 1, top: 0, bottom: 0 }], 800)).toBeNull();
  });

  it('names the first of the lines below the screen', () => {
    expect(lineBeyond([row(42, 900), row(43, 920)], 800)).toEqual({ edge: 'below', line: 42 });
  });

  it('names the last of the lines above the screen', () => {
    expect(lineBeyond([row(2, -200), row(3, -180)], 800)).toEqual({ edge: 'above', line: 3 });
  });

  it('names the nearer of the two when lines lie on both sides', () => {
    expect(lineBeyond([row(2, -500), row(90, 810)], 800)).toEqual({ edge: 'below', line: 90 });
  });
});

describe('SourceView', () => {
  const source: SourceLines = Array.from({ length: 60 }, (_, index) => [{ content: `line ${index}` }]);
  let dispose: VoidFunction = noop;
  let scrolled = 0;

  beforeEach(() => {
    scrolled = 0;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const index = Array.from(this.parentElement?.children ?? []).indexOf(this);
      return new DOMRect(0, index * 20 - scrolled, 100, 20);
    });
  });
  afterEach(() => {
    dispose();
    vi.restoreAllMocks();
    chooseLocale('en');
  });

  it('marks the pane edge nearest a lit line off the screen, until it is scrolled to', async () => {
    const host = document.createElement('div');
    const pointed = pointing();
    dispose = mount(host, () => <SourceView source={source} caption='long' pointed={pointed} fold />);
    const cues = (): string[] =>
      Array.from(
        host.querySelectorAll('[data-beyond]'),
        (cue) => `${cue.getAttribute('data-beyond')} ${cue.textContent}`
      );

    host.querySelector<HTMLButtonElement>('button[aria-expanded]')?.click();
    pointed.value = [{ source, from: 50, to: 52 }];
    const below = cues();
    scrolled = 900;
    window.dispatchEvent(new Event('scroll'));
    const seen = cues();
    scrolled = 2000;
    window.dispatchEvent(new Event('scroll'));
    const above = cues();
    chooseLocale('ru');
    await textsLoaded();
    const russian = cues();
    pointed.value = [];

    expect(below).toEqual(['above ', 'below highlighted: line 50']);
    expect(seen).toEqual(['above ', 'below ']);
    expect(above).toEqual(['above highlighted: line 52', 'below ']);
    expect(russian).toEqual(['above подсвечена строка 52', 'below ']);
    expect(cues()).toEqual(['above ', 'below ']);
  });
});
