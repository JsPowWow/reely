import { startRouter } from '@reely/router';
import type { RouterHistory } from '@reely/router';

import { createFlowSlot } from '../flow/flow.slot';

import type { ReelyNode } from '../types/dommy.types';
import type { Page, Routes } from './router.types';

export interface RouterProps {
  /** The app's routes: from `defineRoutes`, or any function of an address to a page. */
  routes: Routes;
  /** Required, so a page that fails to load or to render, and a path no route answers, still have a view. */
  catch: (error: Error) => ReelyNode;
  /** Where the addresses come from: the browser's history when left out, or a `memoryHistory` for a widget with pages. */
  history?: RouterHistory;
  /** Query params that are settings of the app, not pages, such as `lang`: every move keeps them in the address. */
  keep?: readonly string[];
  /**
   * Whether the reader has moved since the document loaded: the first page is then not scrolled. For a
   * prerendered or server-rendered page, read before the app starts.
   */
  readerMoved?: () => boolean;
}

/**
 * Shows the page of the current URL in its place and keeps following it (`startRouter` of
 * `@reely/router`): each page renders under its own owner and is taken down at the next move, and the
 * router stops with the render that holds it.
 */
export const Router = ({ routes, catch: renderError, history, keep, readerMoved }: RouterProps): DocumentFragment => {
  const slot = createFlowSlot('Router');
  startRouter(routes, {
    history,
    keep,
    readerMoved,
    show: (page) => {
      slot.show(page);
      return slot.nodes();
    },
    fail:
      (error): Page =>
      () =>
        renderError(error),
  });
  return slot.fragment;
};
