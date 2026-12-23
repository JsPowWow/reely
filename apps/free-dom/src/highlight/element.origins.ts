import type { Nullable } from '@reely/utils';
import { isInstanceOf, isNil } from '@reely/utils';

import type { SourceLines } from './source.types';

/** The lines of a demo module that create an element, counted from 1. */
export interface SourceOrigin {
  readonly source: SourceLines;
  readonly from: number;
  readonly to: number;
}

const origins = new WeakMap<Element, SourceOrigin>();

/**
 * Remembers where `element` was made and returns it; the first record wins, so the innermost call
 * names it. `sourceOrigins` wraps the demo modules' element expressions in this.
 */
export const at = <T>(element: T, source: SourceLines, from: number, to: number): T => {
  if (isInstanceOf(Element, element) && !origins.has(element)) {
    origins.set(element, { source, from, to });
  }
  return element;
};

/** Whether `element` was recorded itself, and not only something around it. */
export const hasOrigin = (element: Element): boolean => origins.has(element);

/** Where `node`, or the nearest element around it that a demo made, comes from. */
export const originOf = (node: Node): Nullable<SourceOrigin> => {
  for (let current: Nullable<Node> = node; !isNil(current); current = current.parentNode) {
    const origin = isInstanceOf(Element, current) ? origins.get(current) : null;
    if (!isNil(origin)) {
      return origin;
    }
  }
  return null;
};
