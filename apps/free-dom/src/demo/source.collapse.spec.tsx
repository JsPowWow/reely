import { mount } from '@reely/dommy';
import { isInstanceOf, isNil, noop } from '@reely/utils';

import { lineText } from '../highlight/source.regions';
import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import searchSource from '../pages/dommy/examples/api.search.tsx?highlight';
import notesSource from '../pages/dommy/examples/keyed.notes.tsx?highlight';
import { pointing } from './demo.pointing';
import { collapsedWindow, lineCollapsed } from './source.collapse';
import { SourceView } from './source.view';

import type { SourceLines } from '../highlight/source.types';

const source = (count: number): SourceLines =>
  Array.from({ length: count }, (_, index) => [{ content: `const v${index + 1} = 0;` }]);

/** The numbers of the lines a listing shows, counted from 1. */
const shownLines = (host: Element): number[] =>
  Array.from(host.querySelectorAll('code > *'), (row, index) =>
    isInstanceOf(HTMLElement, row) && row.hidden ? 0 : index + 1
  ).filter((line) => line > 0);

const span = (from: number, to: number): number[] => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const disclosure = (host: Element): HTMLButtonElement => {
  const found = host.querySelector('button[aria-expanded]');
  if (!isInstanceOf(HTMLButtonElement, found)) {
    throw new Error('No disclosure');
  }
  return found;
};

describe('collapsedWindow', () => {
  const plain = (count: number): string[] => Array.from({ length: count }, (_, index) => `const v${index} = 0;`);
  const withLines = (count: number, at: number, ...inserted: string[]): string[] =>
    plain(count).toSpliced(at - 1, inserted.length, ...inserted);

  it('leaves a listing of 30 lines or fewer whole', () => {
    expect(collapsedWindow(plain(30), [])).toBeNull();
    expect(collapsedWindow(plain(30), [27])).toBeNull();
  });

  it('shows the first 20 lines of a longer one that exports nothing', () => {
    expect(collapsedWindow(plain(31), [])).toEqual({ from: 1, to: 20 });
  });

  it.each(['export const a = 1;', 'export function a(): void {}', 'export class A {}'])(
    'starts at `%s`',
    (declaration) => {
      expect(collapsedWindow(withLines(90, 40, declaration), [])).toEqual({ from: 40, to: 59 });
    }
  );

  it('takes in the comment directly above the declaration', () => {
    const lines = withLines(90, 38, '/** Says', ' * what. */', 'export const a = 1;');

    expect(collapsedWindow(lines, [])).toEqual({ from: 38, to: 57 });
  });

  it('starts at the component, past the helpers exported before it', () => {
    const lines = withLines(90, 10, 'export const delay = 1;', '// shows it', 'export const Search = 2;');

    expect(collapsedWindow(lines, [])).toEqual({ from: 11, to: 30 });
  });

  it('passes over an exported type and an indented line', () => {
    const lines = withLines(90, 10, 'export type A = string;', '  export const b = 1;', 'export const c = 1;');

    expect(collapsedWindow(lines, [])).toEqual({ from: 12, to: 31 });
  });

  it('keeps 20 lines when the declaration is near the end', () => {
    expect(collapsedWindow(withLines(90, 85, 'export const a = 1;'), [])).toEqual({ from: 71, to: 90 });
  });

  it('shows the region around the marked lines, led in by three lines, whatever is exported', () => {
    expect(collapsedWindow(withLines(90, 10, 'export const a = 1;'), [50, 51, 52])).toEqual({ from: 47, to: 66 });
  });

  it('keeps the region inside the listing', () => {
    expect(collapsedWindow(plain(90), [89, 90])).toEqual({ from: 71, to: 90 });
  });

  it('takes the region with the most marked lines', () => {
    expect(collapsedWindow(plain(90), [1, 60, 61, 62])).toEqual({ from: 57, to: 76 });
  });

  it.each([
    ['keyed.notes.tsx', notesSource, '// `For` keeps one row per key', 'export const KeyedNotes'],
    ['api.search.tsx', searchSource, '// `Await` shows only', 'export const ApiSearch'],
  ])('folds %s to its component', (_file, demo, first, declaration) => {
    const lines = demo.map(lineText);
    const shown = lines.slice((collapsedWindow(lines, [])?.from ?? 1) - 1);

    expect(shown[0]).toContain(first);
    expect(shown.find((line) => line.startsWith('export '))).toContain(declaration);
  });
});

describe('collapsedWindow with a focus region', () => {
  const plain = Array.from({ length: 90 }, (_, index) => `const v${index} = 0;`);

  it('shows a short region in the middle of 20 lines, whatever is exported', () => {
    const lines = plain.toSpliced(9, 1, 'export const A = 1;');

    expect(collapsedWindow(lines, [], { from: 50, to: 59 })).toEqual({ from: 45, to: 64 });
  });

  it('shows the whole of a longer region', () => {
    expect(collapsedWindow(plain, [], { from: 30, to: 70 })).toEqual({ from: 30, to: 70 });
  });

  it('keeps the window inside the listing', () => {
    expect(collapsedWindow(plain, [], { from: 2, to: 4 })).toEqual({ from: 1, to: 20 });
    expect(collapsedWindow(plain, [], { from: 88, to: 90 })).toEqual({ from: 71, to: 90 });
  });

  it('gives way to the lines added since the previous step', () => {
    expect(collapsedWindow(plain, [50], { from: 5, to: 8 })).toEqual({ from: 47, to: 66 });
  });
});

describe('lineCollapsed', () => {
  const window = { from: 30, to: 49 };

  it('is nothing while a lit line is shown, or none is lit', () => {
    expect(lineCollapsed([2, 31], window)).toBeNull();
    expect(lineCollapsed([], window)).toBeNull();
  });

  it('names the nearest lit line folded away', () => {
    expect(lineCollapsed([4, 6, 80], window)).toEqual({ edge: 'above', line: 6, collapsed: true });
    expect(lineCollapsed([4, 52, 53], window)).toEqual({ edge: 'below', line: 52, collapsed: true });
  });
});

describe('a long listing', () => {
  let dispose: VoidFunction = noop;

  afterEach(() => {
    dispose();
    document.body.replaceChildren();
    chooseLocale('en');
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const render = (view: () => Node): HTMLElement => {
    const host = document.body.appendChild(document.createElement('div'));
    dispose = mount(host, view);
    return host;
  };

  it('has no disclosure when it is short', () => {
    const host = render(() => <SourceView source={source(30)} caption='short' fold />);

    expect(shownLines(host)).toEqual(span(1, 30));
    expect(host.querySelector('button[aria-expanded]')).toBeNull();
  });

  it('is shown whole unless it is told to fold', () => {
    const host = render(() => <SourceView source={source(86)} caption='long' />);

    expect(shownLines(host)).toEqual(span(1, 86));
    expect(host.querySelector('button[aria-expanded]')).toBeNull();
  });

  it('shows 20 lines behind a disclosure that names how many there are, and folds back', () => {
    const host = render(() => <SourceView source={source(86)} caption='long' fold />);
    const button = disclosure(host);
    const read = (): [string | null, string | null, number] => [
      button.textContent,
      button.getAttribute('aria-expanded'),
      shownLines(host).length,
    ];

    const folded = read();
    button.click();
    const whole = read();
    button.click();

    expect(folded).toEqual(['Show all 86 lines', 'false', 20]);
    expect(whole).toEqual(['Show fewer lines', 'true', 86]);
    expect(read()).toEqual(folded);
    expect(button.getAttribute('aria-controls')).toBe(host.querySelector('pre')?.id);
  });

  it('opens at the first line when only a few would be folded above', () => {
    const lines = source(60).map((line, index) =>
      index === 9 ? [{ content: 'export const Demo = () => null;' }] : line
    );
    const host = render(() => <SourceView source={lines} caption='long' fold />);

    expect(shownLines(host)).toHaveLength(29);
    expect(host.querySelector('[data-above]')).toBeNull();
  });

  it('shows the lines added since the previous step, and says how many are above', () => {
    const current = source(60);
    const previous = current.filter((_line, index) => index < 39 || index > 41);
    const host = render(() => <SourceView source={current} previous={previous} caption='grown' fold />);
    const above = (): HTMLButtonElement | null => host.querySelector<HTMLButtonElement>('button[data-above]');

    const folded = [shownLines(host), above()?.textContent, above()?.hidden];
    disclosure(host).click();

    expect(folded).toEqual([span(37, 56), 'Lines 1–36 folded. Show them', false]);
    expect(above()?.hidden).toBe(true);
  });

  it('opens from the line that stands for the folded ones, and keeps the keyboard on the listing', () => {
    const current = source(60);
    const host = render(() => <SourceView source={current} previous={current.toSpliced(39, 3)} caption='grown' fold />);

    host.querySelector<HTMLButtonElement>('button[data-above]')?.click();

    expect(shownLines(host)).toHaveLength(60);
    expect(document.activeElement).toBe(host.querySelector('pre'));
  });

  it('tells each line how far it is indented, for a narrow screen to wrap it under its own start', () => {
    const host = render(() => <SourceView source={[[{ content: 'a(' }], [{ content: '    b' }]]} caption='c' />);
    const indents = Array.from(host.querySelectorAll<HTMLElement>('code > *'), (row) =>
      row.style.getPropertyValue('--indent')
    );

    expect(indents).toEqual(['', '4']);
  });

  it('speaks Russian once it is chosen', async () => {
    const host = render(() => <SourceView source={source(31)} caption='long' fold />);

    chooseLocale('ru');
    await textsLoaded();
    const folded = disclosure(host).textContent;
    disclosure(host).click();

    expect(folded).toBe('Показать весь код: 31 строка');
    expect(disclosure(host).textContent).toBe('Свернуть код');
  });

  describe('with a lit line folded away', () => {
    const long = source(60);
    const pointed = pointing();
    const cue = (host: Element): HTMLElement => {
      const found = host.querySelector('[data-beyond="below"]');
      if (isNil(found) || !isInstanceOf(HTMLElement, found)) {
        throw new Error('No cue');
      }
      return found;
    };
    const renderLit = (): HTMLElement =>
      render(() => <SourceView source={long} caption='long' pointed={pointed} fold />);

    beforeEach(() => {
      vi.useFakeTimers();
      pointed.value = [];
    });

    it('names it on the edge of the pane, and opens on a click there', () => {
      const host = renderLit();

      pointed.value = [{ source: long, from: 42, to: 43 }];
      const named = cue(host).textContent;
      cue(host).click();

      expect(named).toBe('highlighted: line 42');
      expect(disclosure(host).getAttribute('aria-expanded')).toBe('true');
      expect(shownLines(host)).toHaveLength(60);
    });

    it('holds the name long enough to reach it once the pointer has left the demo', () => {
      const host = renderLit();
      pointed.value = [{ source: long, from: 42, to: 42 }];

      pointed.value = [];
      vi.advanceTimersByTime(1999);
      const held = cue(host).textContent;
      vi.advanceTimersByTime(1);

      expect(held).toBe('highlighted: line 42');
      expect(cue(host).textContent).toBe('');
    });

    it('stays folded on a click on the name of a line that is only off the screen', () => {
      const host = renderLit();
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 5000, 100, 20));
      pointed.value = [{ source: long, from: 2, to: 2 }];

      cue(host).click();

      expect(cue(host).textContent).toBe('highlighted: line 2');
      expect(disclosure(host).getAttribute('aria-expanded')).toBe('false');
    });
  });
});
