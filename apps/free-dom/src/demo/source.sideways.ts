import { effect, signal } from '@reely/dommy';
import type { Computed } from '@reely/dommy';
import { listen, size } from '@reely/dommy-kit';

type ScrollBox = Pick<Element, 'scrollLeft' | 'clientWidth' | 'scrollWidth'>;

/** Whether a box scrolled sideways still hides something past its right edge. */
export const runsOn = ({ scrollLeft, clientWidth, scrollWidth }: ScrollBox): boolean =>
  // a zoomed screen scrolls by fractions of a pixel
  scrollWidth - clientWidth - scrollLeft >= 1;

/** `runsOn` of `pane`, followed as it is scrolled and as it or its `content` changes size. */
export const watchSideways = (pane: Element, content: Element): Computed<boolean> => {
  const more = signal(false);
  const sizes = [size(pane), size(content)];
  const measure = (): void => {
    more.value = runsOn(pane);
  };
  effect(() => {
    sizes.forEach((box) => void box.value);
    measure();
  });
  listen(pane, 'scroll', measure, { passive: true });
  return more;
};
