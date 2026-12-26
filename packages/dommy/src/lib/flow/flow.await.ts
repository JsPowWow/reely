import { isSomeFunction, reportUncaught, toErrorWithMessage } from '@reely/basics';
import { onCleanup, subscribe } from '@reely/signals';
import { toErrorString } from '@reely/utils';

import { toNodes } from '../utils/element.children';
import { reportIfUnowned } from '../utils/element.unowned';
import { createFlowSlot } from './flow.slot';

import type { ReactiveValue, ReelyNode } from '../types/dommy.types';

export interface AwaitProps<T> {
  /**
   * The promise, or a signal or getter of it. A getter reruns when what it reads changes: the
   * fallback shows again and the replaced promise is dropped. Its `onCleanup` runs before the next
   * run and on disposal. A getter that throws is a rejection.
   */
  promise: PromiseLike<T> | ReactiveValue<PromiseLike<T>>;
  children: (value: T) => ReelyNode;
  /**
   * Shown while the promise is pending; nothing by default. A plain child is built once and shown
   * again on every reload; a function builds it each time.
   */
  fallback?: ReelyNode | (() => ReelyNode);
  /** Required, so a failure always has a view; a JavaScript caller without it gets the error as text. */
  catch: (error: Error) => ReelyNode;
  /**
   * What a reload shows while the new promise is pending: `'fallback'` (the default) shows the
   * fallback again; `'keep'` keeps the result or error on screen until the new promise settles.
   */
  reload?: 'fallback' | 'keep';
}

// `Promise.try` (ES2025), for runtimes without it: the getter runs now, so the binding tracks what
// it reads, and a getter that throws before it returns a promise fails like a rejected one
function attempt<T>(get: () => PromiseLike<T>): Promise<T> {
  try {
    return Promise.resolve(get());
  } catch (error) {
    return Promise.reject(toErrorWithMessage(error));
  }
}

// a plain fallback is the same nodes on every reload: taken out with the slot, put back when pending
const keep = (content: ReelyNode): (() => ReelyNode) => {
  const nodes = toNodes(content);
  return () => nodes;
};

/**
 * Shows the fallback while a promise is pending, then its result or its error, a result view that
 * throws included. Only the latest promise counts: an earlier one, or one settling after disposal,
 * renders nothing.
 */
export const Await = <T>({
  promise,
  children,
  fallback,
  catch: renderError,
  reload = 'fallback',
}: AwaitProps<T>): DocumentFragment => {
  const slot = createFlowSlot('Await');
  let latest = 0;
  let settled = false;
  const renderFallback = isSomeFunction(fallback) ? fallback : keep(fallback);

  const showError = (reason: unknown): void => {
    try {
      slot.show(() => (isSomeFunction(renderError) ? renderError(toErrorWithMessage(reason)) : toErrorString(reason)));
    } catch (error) {
      reportUncaught(error);
    }
  };

  const wait = (pending: PromiseLike<T>): void => {
    const turn = ++latest;
    if (!(settled && reload === 'keep')) {
      slot.show(renderFallback);
    }
    pending.then(
      (value) => {
        if (turn !== latest) {
          return;
        }
        settled = true;
        try {
          slot.show(() => children(value));
        } catch (error) {
          // a view that replaced its own promise has no slot left to show the error in
          if (turn === latest) {
            showError(error);
          } else {
            reportUncaught(error);
          }
        }
      },
      (reason: unknown) => {
        if (turn === latest) {
          settled = true;
          showError(reason);
        }
      }
    );
  };

  onCleanup(() => {
    latest += 1;
  });
  if (isSomeFunction(promise)) {
    let waited: PromiseLike<T>;
    reportIfUnowned();
    // not `bindValue`: a computed owns no cleanups, so the getter runs in the effect, whose next run
    // and disposal release what it registered
    subscribe(
      () => attempt(promise),
      (pending) => {
        if (pending !== waited) {
          waited = pending;
          wait(pending);
        }
      }
    );
  } else {
    // a caller without the types may pass what is no promise: it resolves, as from a getter
    wait(Promise.resolve(promise));
  }
  return slot.fragment;
};
