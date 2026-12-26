import type { PagedPackage } from '../../site/site.packages';
import type { PackageExample } from './package.examples';
import type { RouterGuide } from './router/router.guide';

/** A package's live examples, from the chunk that holds them: a page brings no other package's router demos. */
export const examplesOf = async (name: PagedPackage): Promise<readonly PackageExample[]> =>
  name === 'router'
    ? (await import('./router.examples')).routerExamples
    : (await import('./package.examples')).packageExamples[name];

/** The topics of a page that lays its examples out itself, from a chunk of their own. */
export const guideOf = async (name: PagedPackage): Promise<typeof RouterGuide | undefined> =>
  name === 'router' ? (await import('./router/router.guide')).RouterGuide : undefined;
