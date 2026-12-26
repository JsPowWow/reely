import { div, span } from '@reely/dommy';
import type { Computed, Signal } from '@reely/dommy';
import { isNil } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { demoText } from './demo.text';
import { watchBeyond } from './source.beyond';
import { watchSideways } from './source.sideways';

import css from './demo.module.css';

import type { Beyond } from './source.beyond';
import type { LineWindow } from './source.collapse';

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

// laid over the right edge of the listing while a line runs past it, over the code, where the
// background's scroll shadow cannot show
const sidewaysCue = (more: Computed<boolean>): HTMLElement =>
  div({ className: () => (more.value ? css.more : ''), aria: { ariaHidden: 'true' } });

/** The lines of a listing that can be lit, and how a folded one opens. */
export interface LitLines {
  rows: readonly Element[];
  lit: Computed<readonly number[]>;
  folded: Computed<Nullable<LineWindow>>;
  open: VoidFunction;
}

/** A listing with the cues at its edges: code running on to the right, and lit lines out of sight. */
export const framed = (listing: HTMLElement, content: HTMLElement, lines?: LitLines): HTMLElement => {
  const pane = div({ className: css.sourcePane }, listing, sidewaysCue(watchSideways(listing, content)));
  if (isNil(lines)) {
    return pane;
  }
  const beyond = watchBeyond(lines.rows, lines.lit, lines.folded);
  return div(
    { className: css.sourceFrame },
    beyondCue('above', beyond, lines.open),
    pane,
    beyondCue('below', beyond, lines.open)
  );
};
