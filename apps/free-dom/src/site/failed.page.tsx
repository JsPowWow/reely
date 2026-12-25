import { effect } from '@reely/dommy';

import { SiteHeader } from './site.header';
import { sitePaths } from './site.paths';
import { siteText } from './site.text';

import guide from './guide.module.css';

interface FailedPageProps {
  retry?: VoidFunction;
}

/** What is shown when a page fails to load: a lost connection, or a bug, since every URL has a route. */
export const FailedPage = ({ retry = (): void => location.reload() }: FailedPageProps): Node => {
  effect(() => {
    document.title = `${siteText().failed} | reely`;
  });
  return (
    <>
      <SiteHeader />
      <main id='main' className={guide.main}>
        <header className={guide.missing}>
          <h1 className={`${guide.title} ${guide.message}`}>{() => siteText().failed}</h1>
          <button type='button' className={guide.start} onClick={retry}>
            {() => siteText().retry}
          </button>
          <a href={sitePaths.packages}>{() => siteText().seePackages}</a>
        </header>
      </main>
    </>
  );
};
