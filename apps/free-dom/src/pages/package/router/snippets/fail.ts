import { startRouter } from '@reely/router';
import type { Routes } from '@reely/router';

declare const routes: Routes<() => Node>;
declare const view: HTMLElement;

startRouter(routes, {
  show: (page) => {
    view.replaceChildren(page());
    return view;
  },
  // answers with a page, of the same kind the routes answer
  fail: (error) => (): Node => document.createTextNode(error.message),
});
