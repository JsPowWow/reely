import { onCleanup, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';
import { later, listen } from '@reely/dommy-kit';
import { hasSome, isInstanceOf, noop } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { originOf } from '../highlight/element.origins';
import { flashMs } from './demo.flash';

import type { SourceOrigin } from '../highlight/element.origins';

/** What a meter and the listing beside it share: the lines to light. */
export type Pointed = Signal<readonly SourceOrigin[]>;

export const pointing = (): Pointed => signal<readonly SourceOrigin[]>([]);

type Light = (origins: readonly SourceOrigin[]) => void;

/** What a reader does in a demo; a change that follows at once is theirs. */
const actions = ['pointerdown', 'click', 'keydown', 'input', 'change'] as const;

const unique = (origins: readonly SourceOrigin[]): SourceOrigin[] =>
  origins.filter(
    (origin, index) =>
      origins.findIndex(
        ({ source, from, to }) => source === origin.source && from === origin.from && to === origin.to
      ) === index
  );

/** Lines lit for a moment: `light` starts it again, and `show` is told when it starts and ends. */
const flashing = (show: () => void): { lines: () => readonly SourceOrigin[]; light: Light } => {
  let lines: readonly SourceOrigin[] = [];
  let cancel: VoidFunction = noop;
  onCleanup(() => cancel());
  return {
    lines: () => lines,
    light: (origins): void => {
      cancel();
      lines = origins;
      show();
      // called outside the render, so `later` has no owner: the cleanup above cancels it
      cancel = later(flashMs, () => {
        lines = [];
        show();
      });
    },
  };
};

/**
 * Sets `pointed` to the lines of the element under the pointer, else in keyboard focus, inside
 * `stage`. The returned call takes changed nodes: what the reader's own action changed shows for a
 * moment over that; later changes show only while nothing is pointed at.
 */
export const pointFrom = (stage: HTMLElement, pointed: Pointed): ((changed: readonly Node[]) => void) => {
  let pointer: Nullable<SourceOrigin> = null;
  let focus: Nullable<SourceOrigin> = null;
  const show = (): void => {
    const held = pointer ?? focus;
    const resting = hasSome(held) ? [held] : other.lines();
    pointed.value = own.lines().length > 0 ? own.lines() : resting;
  };
  const own = flashing(show);
  const other = flashing(show);
  const under = ({ target }: Event): Nullable<SourceOrigin> => (isInstanceOf(Node, target) ? originOf(target) : null);

  // until the reader does something, a change is the page's own doing (a text loading, a mount): not shown
  let used = false;
  // set from an action until the next task: the mutation observer reports its changes in between
  let acting = false;
  let settle: VoidFunction = noop;
  onCleanup(() => settle());
  listen(
    stage,
    actions,
    () => {
      settle();
      used = true;
      acting = true;
      settle = later(0, () => (acting = false));
    },
    { capture: true }
  );

  listen(stage, 'pointerover', (event) => {
    pointer = under(event);
    show();
  });
  listen(stage, 'pointerleave', () => {
    pointer = null;
    show();
  });
  listen(stage, 'focusin', (event) => {
    // a click focuses too: only focus the browser would ring is the reader pointing
    focus = isInstanceOf(Element, event.target) && event.target.matches(':focus-visible') ? under(event) : null;
    show();
  });
  listen(stage, 'focusout', () => {
    focus = null;
    show();
  });

  return (changed) => {
    const origins = unique(changed.map(originOf).filter(hasSome));
    if (used && origins.length > 0) {
      (acting ? own : other).light(origins);
    }
  };
};
