import { isInstanceOf } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import type { Shown } from './router.history';

const firstOf = (shown: Shown, selector: string): Nullable<Element> => {
  for (const node of isInstanceOf(Node, shown) ? [shown] : shown) {
    const found = isInstanceOf(Element, node) && !node.matches(selector) ? node.querySelector(selector) : node;
    if (isInstanceOf(Element, found) && found.matches(selector)) {
      return found;
    }
  }
  return null;
};

/**
 * The heading of a page shown, not one the app shows around it: its `h1`, or its first heading of any
 * level when it has none (a widget's pages start at `h2`).
 */
export const headingIn = (shown: Shown): Nullable<Element> =>
  firstOf(shown, 'h1') ?? firstOf(shown, 'h1, h2, h3, h4, h5, h6');

// what a screen reader can start reading at, and a reader can Tab on from
const readable = 'h2,h3,p,li,pre,a[href],button:enabled,input';

/**
 * `target`, or, when a restored scroll has left it above the window, the first of what follows it there: the next Tab
 * then goes on from what the reader sees, not from the top.
 */
export const inView = (target: Nullable<Element>): Nullable<Element> => {
  if (!target || target.getBoundingClientRect().bottom >= 0) {
    return target;
  }
  const seen = (element: Element): boolean => {
    const { top, height } = element.getBoundingClientRect();
    // 4: after `target` in the document, so a rail or a header that stays on screen does not count
    return top >= 0 && height > 0 && target.compareDocumentPosition(element) === 4;
  };
  return [...document.querySelectorAll(readable)].find(seen) ?? target;
};

// a screen reader starts reading the new page there; the scroll is the router's to set
export const focusOn = (target: Nullable<Element>): void => {
  if (isInstanceOf(HTMLElement, target)) {
    // a link or a button keeps its place in the Tab order
    if (target.tabIndex < 0) {
      target.tabIndex = -1;
    }
    target.focus({ preventScroll: true });
  }
};
