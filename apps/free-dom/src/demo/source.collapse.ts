import { hasSome, isNil } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import type { Beyond } from './source.beyond';

/** The lines a folded listing shows, counted from 1, both ends included. */
export interface LineWindow {
  readonly from: number;
  readonly to: number;
}

/** The longest listing shown whole. */
const wholeLimit = 30;
const windowLength = 20;
/** Lines of context above the first marked one. */
const lead = 3;
/** The most lines worth opening with rather than folding above: a few imports and types. */
const shortHead = 9;

const exported = /^export (const|function|class)\b/;
const exportedComponent = /^export (const|function|class) [A-Z]/;
const comment = /^\s*(\/\/|\/\*|\*)/;

/**
 * The line a listing is about: its first exported PascalCase declaration (a demo's component), else its
 * first export, taking in the comment directly above; else line 1.
 */
const exportStart = (lines: readonly string[]): number => {
  const component = lines.findIndex((line) => exportedComponent.test(line));
  let index = component < 0 ? lines.findIndex((line) => exported.test(line)) : component;
  while (index > 0 && comment.test(lines[index - 1] ?? '')) {
    index -= 1;
  }
  return Math.max(index, 0) + 1;
};

/**
 * What a listing shows while folded: the region with the most of the `marked` lines, else its `focus`,
 * whole and grown to 20 lines around it, else from its component or first export on; `null` for a
 * listing short enough to show whole. It starts at line 1 when only a few lines would be folded above.
 */
export const collapsedWindow = (
  lines: readonly string[],
  marked: readonly number[],
  focus?: Nullable<LineWindow>
): Nullable<LineWindow> => {
  const shown = aboutWindow(lines, marked, focus);
  return hasSome(shown) && shown.from - 1 <= shortHead ? { from: 1, to: shown.to } : shown;
};

const aboutWindow = (
  lines: readonly string[],
  marked: readonly number[],
  focus?: Nullable<LineWindow>
): Nullable<LineWindow> => {
  const count = lines.length;
  if (count <= wholeLimit) {
    return null;
  }
  const startingAt = (from: number): LineWindow => ({ from, to: from + windowLength - 1 });
  const covered = ({ from, to }: LineWindow): number => marked.filter((line) => line >= from && line <= to).length;
  // a window always has its 20 lines, so one that would run past the end starts earlier
  const inside = (from: number): LineWindow => startingAt(Math.max(1, Math.min(from, count - windowLength + 1)));
  if (marked.length === 0) {
    if (isNil(focus)) {
      return inside(exportStart(lines));
    }
    const spare = windowLength - (focus.to - focus.from + 1);
    return spare > 0 ? inside(focus.from - Math.floor(spare / 2)) : focus;
  }
  return marked
    .map((line) => inside(line - lead))
    .reduce((best, next) => (covered(next) > covered(best) ? next : best), startingAt(1));
};

/** The folded lit line to name when `window` shows none of the `lit` lines, and the side it lies on. */
export const lineCollapsed = (lit: readonly number[], { from, to }: LineWindow): Nullable<Beyond> => {
  if (lit.some((line) => line >= from && line <= to)) {
    return null;
  }
  const above = lit.filter((line) => line < from).at(-1);
  const below = lit.find((line) => line > to);
  if (!isNil(below) && (isNil(above) || below - to <= from - above)) {
    return { edge: 'below', line: below, collapsed: true };
  }
  return isNil(above) ? null : { edge: 'above', line: above, collapsed: true };
};
