import { later } from '@reely/dommy-kit';
import { hasSome } from '@reely/utils';

/**
 * A rail of its own height scrolls by itself, so a long one is scrolled to its current link when that
 * link starts below the screen; the page stays where it is.
 */
export const revealCurrent = (rail: Node): Node => {
  later(0, () => {
    if (!(rail instanceof Element)) return;
    const box = rail.querySelector('[aria-current]')?.getBoundingClientRect();
    if (hasSome(box) && box.bottom > window.innerHeight) rail.scrollTop += box.top - window.innerHeight / 2;
  });
  return rail;
};
