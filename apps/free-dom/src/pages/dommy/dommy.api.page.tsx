import { ApiReference } from '../../reference/api.reference';
import { packagesText } from '../../site/packages.text';
import { showHead } from '../../site/page.head';
import { sitePaths } from '../../site/site.paths';
import { siteText } from '../../site/site.text';
import { DommyHeader } from './dommy.header';

import css from './dommy.module.css';

import type { PageHead } from '../../site/head.html';

export const apiHead = (): PageHead => ({
  title: siteText().reference.pageTitle('dommy'),
  description: packagesText().why.dommy,
  canonical: sitePaths.dommyApi,
});

/** Everything `@reely/dommy` exports, on a page of its own. */
export const DommyApiPage = (): Node => {
  showHead(apiHead);

  return (
    <>
      <DommyHeader current='api' />
      <main id='main' className={css.page}>
        <ApiReference name='dommy' page />
      </main>
    </>
  );
};
