import { hasSome, isSomeFunction } from '@reely/basics';
import type { Nullable } from '@reely/utils';

const reducedMotion = (): boolean =>
  isSomeFunction(window.matchMedia) && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// the move each child is still making, apart from the animations the app runs on it
const moves = new WeakMap<Element, Animation>();

// nothing to move for a row of a list that is hidden or off the page
const hasBox = ({ width, height }: DOMRect): boolean => width > 0 || height > 0;

const isSameBox = (from: DOMRect | undefined, child: Element): boolean => {
  const to = child.getBoundingClientRect();
  return from?.left === to.left && from.top === to.top;
};

/**
 * Runs `change`, a synchronous DOM change such as a `For` reorder, and animates each child of
 * `container` that moved from where it is seen. Nothing moves under reduced motion, or for a child
 * with no box before or after. Without a `container`, as with a ref not yet set, `change` just runs.
 */
export const flip = (
  container: Nullable<Element>,
  change: VoidFunction,
  options: KeyframeAnimationOptions = { duration: 250, easing: 'ease-out' }
): void => {
  if (!hasSome(container) || reducedMotion()) {
    change();
    return;
  }
  const before = new Map(Array.from(container.children, (child) => [child, child.getBoundingClientRect()]));
  change();
  // a row seen where it was has not moved: its slide, if any, goes on; the others are measured
  // without their old move, since `before` has them where they are seen
  const moved = Array.from(container.children).filter((child) => !isSameBox(before.get(child), child));
  for (const child of moved) {
    moves.get(child)?.cancel();
  }
  for (const child of moved) {
    const from = before.get(child);
    const to = child.getBoundingClientRect();
    const [dx, dy] = from && hasBox(from) && hasBox(to) ? [from.left - to.left, from.top - to.top] : [0, 0];
    if ((dx !== 0 || dy !== 0) && isSomeFunction(child.animate)) {
      moves.set(child, child.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], options));
    }
  }
};
