import { effect } from '@reely/dommy';

import { describePage } from './page.description';

import type { PageHead } from './head.html';

/** Gives the tab and the description the page's own words while it is shown, following the language. */
export const showHead = (head: () => PageHead): void => {
  effect(() => {
    document.title = head().title;
  });
  describePage(() => head().description);
};
