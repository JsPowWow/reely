import { hasSome } from '@reely/basics';
import type { Nullable } from '@reely/utils';

import { currentPath, currentQuery, pageLoading, showLoading, showPath, showQuery } from './router.current';
import { focusOn, headingIn, inView } from './router.focus';
import { pageAddress } from './router.history';
import { takeOverLinks } from './router.links';
import { leavingEvent, navigate, navigationEvent } from './router.navigate';
import { keepScroll, keptScroll, placeInUrl, scrollToPlace } from './router.scroll';

import type { RouterHistory } from './router.history';

/**
 * The browser's own history: links of this site anywhere in the document, back and forward, and
 * `navigate`; each page opens where the reader had scrolled it, at the place its URL names, or at
 * the top. The query params in `keep` are settings, no part of a page. The first page is not scrolled
 * once `readerMoved` says the reader has moved since the document loaded.
 */
export const browserHistory = (keep: readonly string[] = [], readerMoved?: () => boolean): RouterHistory => {
  let shown = '';
  // gives up on the place of the last arrival: another one has come, or the router has stopped
  let arrival: Nullable<AbortController>;

  return {
    url: () => new URL(location.href),
    path: currentPath,
    query: currentQuery,
    loading: pageLoading,
    loads: showLoading,
    navigate,
    follow: (moved) => {
      const listening = new AbortController();
      const { signal } = listening;
      const { scrollRestoration } = history;
      let saving: ReturnType<typeof setTimeout> | undefined;
      // the page shown keeps where it is scrolled, for a reload and for the way back to it
      const saveScroll = (): void => {
        if (pageAddress(location, keep) === shown) {
          keepScroll();
        }
      };
      // a link to a place on the page shown, a bare `#` too, is the browser's to follow, unless a
      // setting changes too
      takeOverLinks(
        document,
        (link) => {
          if (
            pageAddress(link) === pageAddress(location) &&
            pageAddress(link, keep) === shown &&
            link.href.includes('#')
          ) {
            return false;
          }
          navigate(link.href);
          return true;
        },
        signal
      );
      window.addEventListener('popstate', moved, { signal });
      window.addEventListener(navigationEvent, moved, { signal });
      window.addEventListener(
        'scroll',
        () => {
          clearTimeout(saving);
          saving = setTimeout(saveScroll, 100);
        },
        { signal, passive: true }
      );
      window.addEventListener('pagehide', saveScroll, { signal });
      window.addEventListener(leavingEvent, saveScroll, { signal });
      // pages load after a move, so the browser's own restoring would scroll the page before it is there
      history.scrollRestoration = 'manual';
      return () => {
        listening.abort();
        arrival?.abort();
        clearTimeout(saving);
        history.scrollRestoration = scrollRestoration;
      };
    },
    showing: (): void => {
      shown = pageAddress(location, keep);
      showPath(location.pathname);
      showQuery(location.search);
    },
    arrive: (page, moved): void => {
      const place = placeInUrl();
      const scrolled = keptScroll();
      arrival?.abort();
      arrival = new AbortController();
      // the first page may have been read, from the file it came with, before the router could follow the reader
      if (!moved && readerMoved?.()) {
        // they are where they chose to be
      } else if (hasSome(scrolled)) {
        window.scrollTo(0, scrolled);
      } else if (hasSome(place)) {
        scrollToPlace(place, arrival);
      } else if (moved) {
        window.scrollTo(0, 0);
      }
      const target = place ?? (moved ? headingIn(page) : null);
      focusOn(hasSome(scrolled) ? inView(target) : target);
    },
  };
};
