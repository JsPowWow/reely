import { showHead } from './page.head';
import { SiteHeader } from './site.header';
import { sitePaths } from './site.paths';
import { siteText } from './site.text';

import guide from './guide.module.css';

import type { PageHead } from './head.html';

export const notFoundHead = (): PageHead => ({
  title: siteText().notFound.documentTitle,
  description: siteText().notFound.lead,
});

/** A URL the site has no page for: says which, and offers the ways in. */
export const NotFoundPage = ({ pathname }: { pathname: string }): Node => {
  showHead(notFoundHead);
  return (
    <>
      <SiteHeader />
      <main id='main' className={guide.main}>
        <header className={guide.missing}>
          <h1 className={`${guide.title} ${guide.message}`}>{() => siteText().notFound.title(pathname)}</h1>
          <p className={guide.lead}>{() => siteText().notFound.lead}</p>
          <a className={guide.start} href={sitePaths.packages}>
            {() => siteText().seePackages}
          </a>
        </header>
      </main>
    </>
  );
};
