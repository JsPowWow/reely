import { hasSome } from '@reely/basics';
import { onCleanup } from '@reely/signals';
import type { Nullable } from '@reely/utils';

/** A function that waits out its calls, with a way to drop the waiting call or make it now. */
export interface Debounced<A extends unknown[]> {
  (...args: A): void;
  /** Drops the waiting call. */
  cancel(): void;
  /** Makes the waiting call now, if there is one. */
  flush(): void;
}

/**
 * Calls `fn` with the latest arguments once the calls stop for `ms`. Disposing the render that made
 * it drops the waiting call, and later calls are ignored.
 */
export const debounced = <A extends unknown[]>(fn: (...args: A) => void, ms: number): Debounced<A> => {
  let waiting: Nullable<{ readonly args: A }> = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let disposed = false;

  const cancel = (): void => {
    clearTimeout(timer);
    waiting = null;
  };
  const flush = (): void => {
    if (hasSome(waiting)) {
      const { args } = waiting;
      cancel();
      fn(...args);
    }
  };
  const call = (...args: A): void => {
    if (disposed) {
      return;
    }
    clearTimeout(timer);
    waiting = { args };
    timer = setTimeout(flush, ms);
  };

  onCleanup(() => {
    disposed = true;
    cancel();
  });
  return Object.assign(call, { cancel, flush });
};
