import { effect } from '@reely/dommy';

import { ApiReference } from '../../reference/api.reference';
import { siteText } from '../../site/site.text';
import { DommyHeader } from './dommy.header';

import css from './dommy.module.css';

/** Everything `@reely/dommy` exports, on a page of its own. */
export const DommyApiPage = (): Node => {
  effect(() => {
    document.title = siteText().reference.pageTitle('dommy');
  });

  return (
    <>
      <DommyHeader current='api' />
      <main className={css.page}>
        <ApiReference name='dommy' page />
      </main>
    </>
  );
};
