import { mount, withOwner } from '@reely/dommy';
import { isInstanceOf, isNil, noop } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { at } from '../highlight/element.origins';
import { LikeButton } from '../pages/docs/demos/like.button';
import likeButtonSource from '../pages/docs/demos/like.button.tsx?highlight';
import { StopwatchSlot } from '../pages/docs/demos/stopwatch';
import stopwatchSource from '../pages/docs/demos/stopwatch.tsx?highlight';
import { Tickets } from '../pages/evolution/steps/step10.two-signals';
import ticketsSource from '../pages/evolution/steps/step10.two-signals.ts?highlight';
import { Board } from '../pages/evolution/steps/step12.keyed-list';
import boardSource from '../pages/evolution/steps/step12.keyed-list.tsx?highlight';
import { clickButton, flushMutations } from '../testing/dom.testing';
import { flashMs } from './demo.flash';
import { pointing } from './demo.pointing';
import { DemoWithSource } from './demo.with.source';
import { MutationMeter } from './mutation.meter';
import { SourceView } from './source.view';

import css from './demo.module.css';

import type { SourceLines } from '../highlight/source.types';

const linesLit = (root: Element): string[] =>
  Array.from(root.querySelectorAll(`.${css.lit}`), (line) => line.textContent?.trim() ?? '');

const find = (root: Element, selector: string): Element => {
  const found = root.querySelector(selector);
  if (isNil(found)) {
    throw new Error(`No ${selector}`);
  }
  return found;
};

const focus = (element: Element): void => {
  if (isInstanceOf(HTMLElement, element)) {
    element.focus();
  }
};

// the pointer and focus leaving are reported on the stage itself
const point = (element: Element, type: string): void => {
  element.dispatchEvent(new Event(type, { bubbles: type !== 'pointerleave' }));
};

const likeButton = '<button onClick={() => (likes.value += 1)}>Like</button>';
const likeOutput = "<output className='value'>{likes}</output>";

let dispose: VoidFunction = noop;

const render = (demo: () => Node, source: SourceLines): HTMLElement => {
  const host = document.body.appendChild(document.createElement('div'));
  dispose = mount(host, () => <DemoWithSource demo={demo} source={source} caption='demo' />);
  return host;
};

describe('pointing at a demo', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    dispose();
    document.body.replaceChildren();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it.each([
    ['the pointer is over', (element: Element): void => point(element, 'pointerover')],
    ['the keyboard focused', focus],
  ])('lights the lines that made the element %s', (_how, reach) => {
    const host = render(LikeButton, likeButtonSource);

    reach(find(host, 'figure button'));

    expect(linesLit(host)).toEqual([likeButton]);
  });

  it('lights the line of the file in a listing that leaves region markers out', () => {
    const marked: SourceLines = ['const a = 1;', '// #region focus', '<div />', '<button />', '// #endregion'].map(
      (content) => [{ content }]
    );
    const host = render(() => at(document.createElement('button'), marked, 4, 4), marked);

    point(find(host, 'figure button'), 'pointerover');

    expect(linesLit(host)).toEqual(['<button />']);
  });

  it('does not light an element the mouse focused', () => {
    const host = render(LikeButton, likeButtonSource);
    vi.spyOn(Element.prototype, 'matches').mockReturnValue(false);

    focus(find(host, 'figure button'));

    expect(linesLit(host)).toEqual([]);
  });

  it('lights no lines of a listing of another source', () => {
    const host = document.createElement('div');
    const pointed = pointing();
    dispose = mount(host, () => (
      <>
        <MutationMeter pointed={pointed}>
          <LikeButton />
        </MutationMeter>
        <SourceView source={[...likeButtonSource]} caption='a copy' pointed={pointed} />
      </>
    ));

    point(find(host, 'figure button'), 'pointerover');

    expect(linesLit(host)).toEqual([]);
  });

  it('goes dark when the pointer leaves the stage', () => {
    const host = render(LikeButton, likeButtonSource);
    point(find(host, 'figure button'), 'pointerover');

    point(find(host, `.${css.stage}`), 'pointerleave');

    expect(linesLit(host)).toEqual([]);
  });

  it('keeps the focused element lit when the pointer leaves, and the pointed one when focus leaves', () => {
    const host = render(LikeButton, likeButtonSource);
    const stage = find(host, `.${css.stage}`);
    focus(find(host, 'figure button'));
    point(find(host, 'figure output'), 'pointerover');
    const both = linesLit(host);

    point(stage, 'pointerleave');
    const focused = linesLit(host);
    point(find(host, 'figure output'), 'pointerover');
    point(stage, 'focusout');

    expect(both).toEqual([likeOutput]);
    expect(focused).toEqual([likeButton]);
    expect(linesLit(host)).toEqual([likeOutput]);
  });

  it('lights the rows a click moved over the pointed button for a moment, then the button again', async () => {
    const host = render(Board, boardSource);
    point(find(host, 'figure button'), 'pointerover');
    const button = linesLit(host);

    clickButton(host, 'Update prices');
    await vi.advanceTimersByTimeAsync(flashMs - 1);
    const changed = linesLit(host);
    await vi.advanceTimersByTimeAsync(1);

    expect(changed).toContain("<li className='row'>");
    expect(changed).not.toContain(button[0]);
    expect(linesLit(host)).toEqual(button);
  });

  it('lights what a change touched for as long as its tint shows, when nothing is pointed at', async () => {
    const host = render(LikeButton, likeButtonSource);

    clickButton(host, 'Like');
    await vi.advanceTimersByTimeAsync(flashMs - 1);
    const flashed = linesLit(host);
    await vi.advanceTimersByTimeAsync(1);

    expect(flashed).toEqual([likeOutput]);
    expect(linesLit(host)).toEqual([]);
  });

  it('lights the lines of every element a change touched, each once', async () => {
    const host = render(Tickets, ticketsSource);

    clickButton(host, '+1');
    await vi.advanceTimersByTimeAsync(0);
    const lit = linesLit(host).join('\n');

    expect(lit).toContain('output(');
    expect(lit).toContain("p({ className: 'summary' }, summary)");
    expect(lit).toContain('disabled: () => tickets.value === 0 }');
    expect(new Set(linesLit(host)).size).toBe(linesLit(host).length);
  });

  it.each([
    ['pointed at', (element: Element): void => point(element, 'pointerover')],
    ['keyboard focused', focus],
  ])('keeps a %s element lit while the demo ticks by itself', async (_how, reach) => {
    const host = render(StopwatchSlot, stopwatchSource);
    clickButton(host, 'Mount a stopwatch');
    await vi.advanceTimersByTimeAsync(flashMs);
    reach(find(host, 'figure button'));
    const held = linesLit(host);

    await vi.advanceTimersByTimeAsync(250);

    expect(held.join('')).toContain('<button onClick={toggle}>');
    expect(linesLit(host)).toEqual(held);
  });

  it('lights what the demo changes by itself while nothing is pointed at or focused', async () => {
    const host = render(StopwatchSlot, stopwatchSource);
    clickButton(host, 'Mount a stopwatch');

    await vi.advanceTimersByTimeAsync(1000);

    expect(linesLit(host).join('')).toContain("<output className='value'>");
  });

  it('lights nothing for a change nobody asked for, such as one made as the page loads', async () => {
    const host = render(LikeButton, likeButtonSource);

    find(host, 'figure output').textContent = 'loaded';
    await vi.advanceTimersByTimeAsync(0);

    expect(linesLit(host)).toEqual([]);
  });

  it('stops listening and timing with its owner', async () => {
    const pointed = pointing();
    let meter: Nullable<HTMLElement> = null;
    let stop: VoidFunction = noop;
    withOwner((release) => {
      stop = release;
      meter = MutationMeter({ pointed, children: <LikeButton /> });
    });
    const host = document.createElement('div');
    host.append(meter ?? '');
    clickButton(host, 'Like');
    await vi.advanceTimersByTimeAsync(0);

    stop();
    const atDispose = pointed.value;
    await vi.advanceTimersByTimeAsync(flashMs);
    point(find(host, 'button'), 'pointerover');

    expect(atDispose).toHaveLength(1);
    expect(pointed.value).toBe(atDispose);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('a pointed line', () => {
  afterEach(() => dispose());

  it('is the only one rewritten', async () => {
    const host = render(LikeButton, likeButtonSource);
    const written = new Set<Node>();
    const observer = new MutationObserver((records) => records.forEach((record) => written.add(record.target)));
    observer.observe(find(host, 'pre'), { subtree: true, attributes: true });

    point(find(host, 'figure button'), 'pointerover');
    await flushMutations();
    observer.disconnect();

    expect(written.size).toBe(1);
  });
});
