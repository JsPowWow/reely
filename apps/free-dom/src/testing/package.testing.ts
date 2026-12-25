import { packageExamples } from '../pages/package/package.examples';
import { routerExamples } from '../pages/package/router.examples';

import type { PackageExample } from '../pages/package/package.examples';
import type { PagedPackage } from '../site/site.packages';

/** Every package's examples at once, which the site loads a chunk at a time. */
export const allExamples: Readonly<Record<PagedPackage, readonly PackageExample[]>> = {
  ...packageExamples,
  router: routerExamples,
};
