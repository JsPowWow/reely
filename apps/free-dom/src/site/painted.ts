import { isSomeFunction } from '@reely/basics';

// past the 3 s a page is held for its fonts (`head.html.ts`), should no paint be reported
const longest = 4000;

const reportsPaints = (): boolean =>
  isSomeFunction(globalThis.PerformanceObserver) && PerformanceObserver.supportedEntryTypes.includes('paint');

/**
 * Settles once the page on screen has been painted. Text taken away before the browser has reported its paint is
 * not counted as painted, and the copy that replaces it is then the page's largest paint, as late as that comes.
 */
export const painted = (): Promise<void> =>
  new Promise((done) => {
    // a hidden tab paints nothing, and nobody is looking
    if (document.visibilityState === 'hidden' || !reportsPaints()) {
      done();
      return;
    }
    setTimeout(done, longest);
    new PerformanceObserver((list, observer) => {
      if (list.getEntriesByName('first-contentful-paint').length > 0) {
        observer.disconnect();
        setTimeout(done);
      }
    }).observe({ type: 'paint', buffered: true });
  });
