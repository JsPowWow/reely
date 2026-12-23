import { isSomeFunction } from '@reely/basics';

const reducedMotion = (): boolean =>
  isSomeFunction(window.matchMedia) && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// the move each child is still making, apart from the animations the app runs on it
const moves = new WeakMap<Element, Animation>();

/**
 * Runs `change`, a synchronous DOM change such as a `For` reorder, and animates each child of
 * `container` that moved from its old place; nothing animates under reduced motion.
 */
export const flip = (
  container: Element,
  change: VoidFunction,
  options: KeyframeAnimationOptions = { duration: 250, easing: 'ease-out' }
): void => {
  if (reducedMotion()) {
    change();
    return;
  }
  const before = new Map(Array.from(container.children, (child) => [child, child.getBoundingClientRect()]));
  change();
  const children = Array.from(container.children);
  // `before` has each row where it is seen; its new place must be measured without the old move
  for (const child of children) {
    moves.get(child)?.cancel();
  }
  for (const child of children) {
    const from = before.get(child);
    const to = child.getBoundingClientRect();
    const [dx, dy] = from ? [from.left - to.left, from.top - to.top] : [0, 0];
    if ((dx !== 0 || dy !== 0) && isSomeFunction(child.animate)) {
      moves.set(child, child.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], options));
    }
  }
};
