import { hasProperty, isInstanceOf } from '@reely/utils';

const pagerRels = { ArrowLeft: 'prev', ArrowRight: 'next' } as const;

const typingTags = new Set(['INPUT', 'TEXTAREA', 'SELECT']);

const isTypingTarget = (target: EventTarget | null): boolean =>
  isInstanceOf(HTMLElement, target) && (target.isContentEditable || typingTags.has(target.tagName));

// a focused code block that is wider than its box scrolls with the arrows; the pager must not take them
const scrollsSideways = (target: EventTarget | null): boolean => {
  for (let node = isInstanceOf(Element, target) ? target : null; node; node = node.parentElement) {
    if (node.scrollWidth > node.clientWidth && node !== document.body && node !== document.documentElement) {
      return true;
    }
  }
  return false;
};

/** Follows the pager's `rel="prev"` or `rel="next"` link on ← or →, except with modifiers, in a field, or where the arrows scroll sideways. */
export const followPagerKey = (event: KeyboardEvent): void => {
  const { key } = event;
  if (
    !hasProperty(key, pagerRels) ||
    event.defaultPrevented ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey ||
    isTypingTarget(event.target) ||
    scrollsSideways(event.target)
  ) {
    return;
  }
  const link = document.querySelector(`a[rel="${pagerRels[key]}"]`);
  if (isInstanceOf(HTMLAnchorElement, link)) {
    event.preventDefault();
    link.click();
  }
};
