import type { PagedPackage } from '../../site/site.packages';
import type { PackageExample } from './package.examples';

/** A package's live examples, from the chunk that holds them: a page brings no other package's router demos. */
export const examplesOf = async (name: PagedPackage): Promise<readonly PackageExample[]> =>
  name === 'router'
    ? (await import('./router.examples')).routerExamples
    : (await import('./package.examples')).packageExamples[name];
