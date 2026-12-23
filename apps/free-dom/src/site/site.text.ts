import { localized } from '../i18n/localized';

const en = {
  nav: { label: 'Site', packages: 'Packages', games: 'Games', labs: 'Labs' },
  dommyNav: { overview: 'Overview', docs: 'Docs', evolution: 'Evolution', api: 'API' },
  language: { label: 'Language' },
  skip: 'Skip to content',
  pager: { previous: 'Previous', next: 'Next' },
  openDocs: 'Open the docs',
  seePackages: 'See the packages',
  copy: { copy: 'Copy', done: 'Copied', code: 'Copy the code', command: 'Copy the install command' },
  notFound: {
    documentTitle: 'Not found | reely',
    title: (pathname: string): string => `There is no page at ${pathname}`,
    lead: 'reely is a set of small packages, each with its own page; the list is on the home page.',
  },
  failed: 'This page failed to load.',
  retry: 'Retry',
  reference: {
    title: 'What it exports',
    note: 'Everything you can import, as its published types declare it. The descriptions come from the source.',
    index: 'Exports',
    link: 'API reference',
    pageTitle: (name: string): string => `@reely/${name} API`,
    filter: 'Filter by name',
    shown: (count: number, total: number): string => `Showing ${count} of ${total}`,
    nothing: (query: string): string => `Nothing matches “${query}”`,
    groups: {
      values: 'Functions and values',
      elements: 'Elements',
      flow: 'Lists, conditions and async',
      signals: 'Signals',
      mount: 'Mount and setup',
      router: 'Router',
    },
    tagFactories: 'Tag factories',
    types: 'Types',
    source: 'Source',
    sourceOf: (name: string): string => `Source of ${name}`,
    from: 'from',
    deprecated: 'Deprecated',
  },
};

/** The words of the parts pages share: the header, dommy's strip, the pager, the page that is not there, the API reference. */
export type SiteText = typeof en;

export const siteText = localized(en, () => import('./site.text.ru').then((module) => module.ru));
