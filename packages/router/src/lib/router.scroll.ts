import { isPlainObject } from '@reely/basics';
import { hasProperty, isNil, isNumber } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { decode } from './router.decode';

const scrollKey = 'reelyScroll';

/** Where the reader had scrolled the page of the current history entry, kept in its state for a reload too. */
export const keptScroll = (): number | undefined => {
  const { state } = history;
  const scrolled = hasProperty(scrollKey, state) ? state[scrollKey] : undefined;
  return isNumber(scrolled) ? scrolled : undefined;
};

/**
 * Keeps where the page of the current history entry is scrolled, and what else its state held; a state
 * the app stored that is no plain object stays as it is.
 */
export const keepScroll = (): void => {
  const { state } = history;
  if (!isNil(state) && !isPlainObject(state)) {
    return;
  }
  try {
    history.replaceState({ ...state, [scrollKey]: window.scrollY }, '');
  } catch {
    // Safari refuses past 100 calls in 30 seconds: the next pause in scrolling saves it
  }
};

/** The element the hash of the location names. */
export const placeInUrl = (): Nullable<HTMLElement> =>
  location.hash === '' ? null : document.getElementById(decode(location.hash.slice(1)));

// how a reader moves about the page; a `scroll` event would not tell them from the browser's own scroll anchoring
const readerMoves = ['wheel', 'pointerdown', 'keydown'];

// how long a place waits for the fonts before it is scrolled to without them
const fontsWait = 3000;

/**
 * Scrolls to the place the hash names, once: after the fonts its text asked for are in, as they change the height of
 * the text above it, or at once when none is on its way. Not for a reader who has moved meanwhile, nor once `arrival`
 * is over.
 */
export const scrollToPlace = (place: HTMLElement, arrival: AbortController): void => {
  const over = (): void => arrival.abort();
  const { signal } = arrival;
  const scroll = (): void => {
    if (!signal.aborted) {
      placeInUrl()?.scrollIntoView();
      over();
    }
  };
  // laid out now, so that its fonts are asked for before `status` is read
  place.getBoundingClientRect();
  // a document without the font loading API, as in a test, has nothing to wait for
  if (document.fonts?.status !== 'loading') {
    scroll();
    return;
  }
  readerMoves.forEach((type) => addEventListener(type, over, { signal }));
  void document.fonts.ready.then(scroll);
  setTimeout(scroll, fontsWait);
};
