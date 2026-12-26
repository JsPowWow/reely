import { forEachSettled, isSomeFunction } from '@reely/basics';
import { signal } from '@reely/signals';

import { focusOn, headingIn } from './router.focus';
import { addressUrl, anyOrigin } from './router.history';

import type { RouterHistory } from './router.history';

/**
 * A history kept in memory, for a router inside part of the page (a widget, a dialog, a demo): it
 * starts at `start` and leaves the document's URL alone. It follows the links `followLinks` gives it.
 */
export const memoryHistory = (start = '/'): RouterHistory => {
  let now = addressUrl(start) ?? new URL(anyOrigin);
  const shown = signal(now.pathname);
  const search = signal(now.search);
  const loading = signal(false);
  const movers = new Set<() => void>();

  return {
    url: () => new URL(now),
    path: () => shown.value,
    query: () => new URLSearchParams(search.value),
    loading: () => loading.value,
    loads: (value): void => {
      loading.value = value;
    },
    navigate: (to): void => {
      now = new URL(to, now);
      forEachSettled(movers, (moved) => moved());
    },
    follow: (moved) => {
      movers.add(moved);
      return (): void => void movers.delete(moved);
    },
    showing: (): void => {
      shown.value = now.pathname;
      search.value = now.search;
    },
    arrive: (page, moved): void => {
      // with no DOM, as in Node, there is nothing to focus
      if (moved && isSomeFunction(globalThis.Node)) {
        focusOn(headingIn(page));
      }
    },
  };
};
