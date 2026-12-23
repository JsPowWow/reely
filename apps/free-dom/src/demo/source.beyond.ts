import { effect, onCleanup, signal } from '@reely/dommy';
import type { Computed, Signal } from '@reely/dommy';
import { later, listen } from '@reely/dommy-kit';
import { hasSome, isNil, noop } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { lineCollapsed } from './source.collapse';

import type { LineWindow } from './source.collapse';

/** A listing line and where it is on the screen. */
export interface LineBox {
  readonly line: number;
  readonly top: number;
  readonly bottom: number;
}

/** The lit line to name when none is on the screen, and the side it lies on. */
export interface Beyond {
  readonly edge: 'above' | 'below';
  readonly line: number;
  /** The line is folded away, not only off the screen. */
  readonly collapsed?: true;
}

/** How long the name of a folded line outlives its light: a pointer leaving the demo has to reach it. */
const holdMs = 2000;

/** The nearest of the lit `boxes` off a screen `height` tall; `null` while one is on it. */
export const lineBeyond = (boxes: readonly LineBox[], height: number): Nullable<Beyond> => {
  const laidOut = boxes.filter(({ top, bottom }) => bottom > top);
  const middle = ({ top, bottom }: LineBox): number => (top + bottom) / 2;
  if (laidOut.some((box) => middle(box) >= 0 && middle(box) <= height)) {
    return null;
  }
  const above = laidOut.filter((box) => middle(box) < 0).at(-1);
  const below = laidOut.find((box) => middle(box) > height);
  if (isNil(below)) {
    return isNil(above) ? null : { edge: 'above', line: above.line };
  }
  return hasSome(above) && -middle(above) < middle(below) - height
    ? { edge: 'above', line: above.line }
    : { edge: 'below', line: below.line };
};

/**
 * Follows the lit lines of a listing as they change and the page scrolls; `rows` are its lines,
 * `lit` their numbers, counted from 1, and `folded` what a folded listing shows of them.
 */
export const watchBeyond = (
  rows: readonly Element[],
  lit: Computed<readonly number[]>,
  folded: Computed<Nullable<LineWindow>>
): Signal<Nullable<Beyond>> => {
  const beyond = signal<Nullable<Beyond>>(null);
  let cancelRelease: VoidFunction = noop;
  onCleanup(() => cancelRelease());
  const measure = (numbers: readonly number[], shown: Nullable<LineWindow>): void => {
    const boxes = numbers.flatMap((line) => {
      const box = rows[line - 1]?.getBoundingClientRect();
      return isNil(box) ? [] : [{ line, top: box.top, bottom: box.bottom }];
    });
    const next = (isNil(shown) ? null : lineCollapsed(numbers, shown)) ?? lineBeyond(boxes, window.innerHeight);
    const last = beyond.peek();
    cancelRelease();
    if (numbers.length === 0 && hasSome(shown) && last?.collapsed) {
      cancelRelease = later(holdMs, () => (beyond.value = null));
    } else if (next?.edge !== last?.edge || next?.line !== last?.line || next?.collapsed !== last?.collapsed) {
      beyond.value = next;
    }
  };
  effect(() => measure(lit.value, folded.value));
  const remeasure = (): void => measure(lit.peek(), folded.peek());
  // captured, so a scroll of any box around the listing counts
  listen(window, 'scroll', remeasure, { capture: true, passive: true });
  listen(window, 'resize', remeasure, { passive: true });
  return beyond;
};
