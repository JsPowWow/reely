import { defineRoutes, pageLoading } from '@reely/router';
import { effect } from '@reely/signals';

export const routes = defineRoutes({
  // its own chunk, downloaded when /reports is first opened
  '/reports': () => import('./reports.page').then(({ reportsPage }) => reportsPage),
});

// the page shown stays while the next one loads: say that one is coming
const bar = document.createElement('progress');
effect(() => {
  bar.hidden = !pageLoading();
});
