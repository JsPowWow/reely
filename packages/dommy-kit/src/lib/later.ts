import { onCleanup, withOwner } from '@reely/signals';

/**
 * Runs `fn` once after `ms`, unless its owner is disposed first; returns the cancel. With `ms` of 0
 * it runs once the render is in the document: the place to focus a field or measure a node.
 */
export const later = (ms: number, fn: VoidFunction): VoidFunction =>
  // an owner of its own, released when it runs, so a long-lived view does not keep spent timers
  withOwner((release) => {
    const timer = setTimeout(() => {
      release();
      fn();
    }, ms);
    onCleanup(() => {
      clearTimeout(timer);
    });
    return release;
  });
