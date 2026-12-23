import { button, code, computed, div, ins, p, pre, signal, span } from '@reely/dommy';
import type { Computed, Signal } from '@reely/dommy';
import type { Nullable } from '@reely/utils';
import { hasSome, isNil, isSomeFunction } from '@reely/utils';

import { lineText } from '../highlight/source.regions';
import { demoText } from './demo.text';
import { watchBeyond } from './source.beyond';
import { collapsedWindow } from './source.collapse';

import css from './demo.module.css';

import type { SourceLines, SourceToken } from '../highlight/source.types';
import type { Pointed } from './demo.pointing';
import type { Beyond } from './source.beyond';
import type { LineWindow } from './source.collapse';

/** Marks the lines of `current` outside its longest common subsequence with `previous`. */
const markInsertedLines = (previous: readonly string[], current: readonly string[]): boolean[] => {
  const columns = current.length + 1;
  // common[i * columns + j] — LCS length of previous[i..] and current[j..]
  const common = new Uint16Array((previous.length + 1) * columns);
  const lcs = (i: number, j: number): number => common[i * columns + j] ?? 0;
  for (let i = previous.length - 1; i >= 0; i--) {
    for (let j = current.length - 1; j >= 0; j--) {
      common[i * columns + j] =
        previous[i] === current[j] ? lcs(i + 1, j + 1) + 1 : Math.max(lcs(i + 1, j), lcs(i, j + 1));
    }
  }
  const inserted = current.map(() => true);
  for (let i = 0, j = 0; i < previous.length && j < current.length; ) {
    if (previous[i] === current[j]) {
      inserted[j] = false;
      i++;
      j++;
    } else if (lcs(i + 1, j) >= lcs(i, j + 1)) {
      i++;
    } else {
      j++;
    }
  }
  return inserted;
};

const isBlank = (line: string): boolean => line.trim() === '';

/** A blank line is inserted only between inserted code; next to unchanged code it is a separator. */
const markBlankLines = (lines: readonly string[], inserted: readonly boolean[]): boolean[] => {
  const isInsertedCode = (index: number): boolean => !isBlank(lines[index] ?? '') && inserted[index] === true;
  const nearestCode = (from: number, step: 1 | -1): number => {
    let index = from;
    while (index >= 0 && index < lines.length && isBlank(lines[index] ?? '')) {
      index += step;
    }
    return index;
  };
  return lines.map((line, index) =>
    isBlank(line)
      ? isInsertedCode(nearestCode(index, -1)) && isInsertedCode(nearestCode(index, 1))
      : inserted[index] === true
  );
};

interface SourceViewProps {
  source: SourceLines;
  /** Says what the listing shows, and what is marked in it: text, or a getter of it that follows the language. */
  caption: string | (() => string);
  /** The source this one grows from: lines it lacks are marked; nothing is marked without it. */
  previous?: Nullable<SourceLines>;
  /** Lights the lines it names, when they are lines of this very `source`. */
  pointed?: Pointed;
}

const renderToken = ({ content, color }: SourceToken): HTMLSpanElement =>
  span(isNil(color) ? null : { styles: { color } }, content);

// a marker on the side of the listing where lit lines lie off the screen or folded away; it sticks
// to the screen's edge. It is hidden from assistive technology: its click is the disclosure's again
const beyondCue = (edge: Beyond['edge'], beyond: Signal<Nullable<Beyond>>, open: VoidFunction): HTMLElement => {
  const shown = (): Nullable<Beyond> => (beyond.value?.edge === edge ? beyond.value : null);
  return div(
    { className: edge === 'above' ? css.beyondAbove : css.beyondBelow, aria: { ariaHidden: 'true' } },
    span(
      {
        'data-beyond': edge,
        className: () => (shown()?.collapsed ? css.beyondFolded : ''),
        onClick: () => shown()?.collapsed && open(),
      },
      () => {
        const at = shown();
        return isNil(at) ? '' : demoText().source.line(at.line);
      }
    )
  );
};

const framed = (listing: HTMLElement, beyond: Signal<Nullable<Beyond>>, open: VoidFunction): HTMLElement =>
  div({ className: css.sourceFrame }, beyondCue('above', beyond, open), listing, beyondCue('below', beyond, open));

/** The button under a long listing that shows all of it, and folds it again. */
const disclosure = (expanded: Signal<boolean>, listingId: string, count: number): HTMLElement => {
  const toggle = (): void => {
    expanded.value = !expanded.peek();
    // folding takes the button up with the lines: keep it in view
    if (!expanded.peek() && isSomeFunction(element.scrollIntoView)) {
      element.scrollIntoView({ block: 'nearest' });
    }
  };
  const element = button(
    {
      type: 'button',
      className: css.disclosure,
      aria: { ariaExpanded: () => String(expanded.value), ariaControls: listingId },
      onClick: toggle,
    },
    () => (expanded.value ? demoText().source.fewer : demoText().source.all(count))
  );
  return element;
};

let sourceViews = 0;

/**
 * Shows the source of a demo under its caption, marking the lines added since `previous`; a long one
 * is folded to its marked lines, or to what it exports.
 */
export const SourceView = ({ source, caption, previous, pointed }: SourceViewProps): HTMLElement => {
  // ids unique per view, for the listing's accessible name and its disclosure
  const titleId = `source-title-${++sourceViews}`;
  const captionId = `source-caption-${sourceViews}`;
  const listingId = `source-listing-${sourceViews}`;
  const lines = source.map(lineText);
  const inserted = isNil(previous)
    ? lines.map(() => false)
    : markBlankLines(lines, markInsertedLines(previous.map(lineText), lines));
  const fold = collapsedWindow(
    lines,
    inserted.flatMap((isNew, index) => (isNew ? [index + 1] : []))
  );
  const expanded = signal(false);
  const folded: Computed<Nullable<LineWindow>> = computed(() => (expanded.value ? null : fold));
  const litLines = computed(() => {
    const origins = (pointed?.value ?? []).filter((origin) => origin.source === source);
    return source.flatMap((_line, index) =>
      origins.some(({ from, to }) => from <= index + 1 && index + 1 <= to) ? [index + 1] : []
    );
  });
  // bound only when there is something to point from; a line is written when it turns lit or dark
  const classOf = (base: string | undefined, line: number): string | undefined | (() => string) =>
    isNil(pointed) ? base : (): string => (litLines.value.includes(line) ? `${base} ${css.lit}` : String(base));
  const propsOf = (
    base: string | undefined,
    line: number
  ): { className: string | undefined | (() => string); hidden?: () => boolean } => ({
    className: classOf(base, line),
    ...(hasSome(fold) && (line < fold.from || line > fold.to) && { hidden: () => !expanded.value }),
  });
  const rows = source.map((line, index) =>
    inserted[index]
      ? ins(propsOf(css.added, index + 1), line.map(renderToken), '\n')
      : span(propsOf(css.line, index + 1), line.map(renderToken), '\n')
  );
  const hiddenAbove = isNil(fold) ? 0 : fold.from - 1;
  const listing = pre(
    // focusable, so a keyboard can scroll a long line into view
    { id: listingId, className: css.source, tabIndex: 0, aria: { ariaLabelledby: `${titleId} ${captionId}` } },
    hiddenAbove > 0 &&
      div({ className: css.above, 'data-above': '' }, () =>
        expanded.value ? '' : demoText().source.above(hiddenAbove)
      ),
    code(null, rows)
  );
  return div(
    { className: css.sourcePanel },
    p(
      { className: css.sourceCaption },
      span({ id: titleId, className: 'visually-hidden' }, () => demoText().source.title),
      span({ id: captionId }, caption)
    ),
    isNil(pointed) ? listing : framed(listing, watchBeyond(rows, litLines, folded), () => (expanded.value = true)),
    hasSome(fold) && disclosure(expanded, listingId, lines.length)
  );
};
