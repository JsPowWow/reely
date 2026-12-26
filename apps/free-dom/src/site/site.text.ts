import { localized } from '../i18n/localized';

import type { AbsentIdea } from '../reference/reference.absent';

const en = {
  nav: { label: 'Site', packages: 'Packages', games: 'Games', labs: 'Labs' },
  dommyNav: { overview: 'Overview', docs: 'Docs', evolution: 'Evolution', api: 'API' },
  language: { label: 'Language' },
  theme: 'Dark theme',
  skip: 'Skip to content',
  footer: {
    label: 'Everywhere on the site',
    tagline: 'Small TypeScript packages, each usable on its own, with no runtime dependencies.',
    packages: 'Packages',
    more: 'More',
    docs: 'Docs',
    evolution: 'Evolution',
    api: 'API reference',
    games: 'Memory game',
    labs: 'Labs',
    builtWith: 'This site is built with reely: every demo on it is the code that runs.',
    license: 'MIT license',
  },
  pager: { previous: 'Previous', next: 'Next' },
  openDocs: 'Open the docs',
  seePackages: 'See the packages',
  copy: {
    copy: 'Copy',
    done: 'Copied',
    byHand: 'Press Ctrl+C / ⌘C to copy',
    code: (name: string): string => `Copy the code: ${name}`,
    command: 'Copy the install command',
  },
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
    absent: {
      context:
        'dommy has no context: pass what a component needs as a prop, or import the module that holds its signal.',
      store: 'No store: a signal of an object, or a module of signals with the functions that write them.',
      portal: 'No portal: onCleanup(mount(layer, () => <Toast />)) in a component renders elsewhere and goes with it.',
      boundary: 'No error boundary: Await and Router take a catch view; a binding that throws keeps what it showed.',
      server: 'No server rendering: dommy renders in the browser.',
      suspense:
        'Suspense is Await: a promise, a fallback and a catch view; a lazy page is a route that returns import().',
      state: 'useState and createSignal are signal.',
      effect: 'useEffect and createEffect are effect; a cleanup goes to onCleanup.',
      memo: 'useMemo and createMemo are computed.',
      index: 'Index is For over the positions: each={() => cells.value.map((_cell, at) => at)}.',
      switch: 'Switch and Match are Keyed over the case, or nested Show.',
    } satisfies Record<AbsentIdea, string>,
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
