import type { Page } from '@reely/dommy/router';

import { textsLoaded } from '../i18n/localized';
import { examplesOf, guideOf } from '../pages/package/examples.of';
import { reloadOnStaleChunk } from './stale.chunk';

import type { PackageExample } from '../pages/package/package.examples';
import type { PackagePage } from '../pages/package/package.page';
import type { PagedPackage } from '../site/site.packages';

interface PackageModule {
  PackagePage: typeof PackagePage;
  examples: readonly PackageExample[];
  Guide: Awaited<ReturnType<typeof guideOf>>;
}

// `sessionStorage` is read inside the listener's guard: where it is blocked, the getter itself throws
reloadOnStaleChunk(window, {
  storage: {
    getItem: (key) => sessionStorage.getItem(key),
    setItem: (key, value) => sessionStorage.setItem(key, value),
  },
  reload: () => location.reload(),
});

/**
 * A page of the site in its own chunk, loaded when first opened. The Russian words the chunk brings are
 * awaited too: a demo shown in English and then rewritten would count the translation as its own writes.
 */
export const chunk =
  <M>(load: () => Promise<M>) =>
  (render: (module: M) => Node): Promise<Page> =>
    load().then(async (module) => {
      await textsLoaded();
      return (): Node => render(module);
    });

export const apiChunk = chunk(() => import('../pages/dommy/dommy.api.page'));
export const dommyChunk = chunk(() => import('../pages/dommy/dommy.page'));
export const docsChunk = chunk(() => import('../pages/docs/docs.page'));
export const evolutionChunk = chunk(() => import('../pages/evolution/evolution.page'));
export const labsChunk = chunk(() => import('../pages/labs/labs.page'));
// with the examples of this package alone: the router's demos would double every other package's page
export const packageChunk = (name: PagedPackage): ((render: (module: PackageModule) => Node) => Promise<Page>) =>
  chunk(async (): Promise<PackageModule> => {
    const [page, examples, Guide] = await Promise.all([
      import('../pages/package/package.page'),
      examplesOf(name),
      guideOf(name),
    ]);
    return { PackagePage: page.PackagePage, examples, Guide };
  });
