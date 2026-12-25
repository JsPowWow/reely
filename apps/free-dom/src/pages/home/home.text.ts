import { localized } from '../../i18n/localized';

import type { SitePackage } from '../../site/site.packages';

/** The packages that draw the scoreboard; the credits name the part each one does. */
export const boardPackages = ['signals', 'dommy', 'dommy-kit'] as const satisfies readonly SitePackage[];

type BoardPackage = (typeof boardPackages)[number];

const en = {
  documentTitle: 'reely: small TypeScript packages, no dependencies',
  description:
    'Small TypeScript packages with no third-party dependencies, built around @reely/dommy: real DOM bound to signals, one write per change.',
  title: 'Signals wired straight to real DOM.',
  lead: (jsxApp: string): string =>
    `@reely/dommy updates only the text or attribute a signal is bound to. No virtual DOM, no compiler plugin: typed JSX or plain functions, no third-party dependencies, ${jsxApp} gzip for a JSX app.`,
  builtWith: 'This site is built with reely.',
  seeDommy: 'See @reely/dommy',
  compare: 'Compare with React, Solid and Lit',
  allPackages: 'All packages',
  facts: {
    jsxApp: 'a JSX app with For, Show and mount, gzipped',
    outside: 'third-party dependencies',
    packages: 'packages, each usable alone',
  },
  board: {
    madeWith: 'The board is made with',
    source: 'The board’s source on GitHub',
    parts: {
      signals: 'the race in one signal, the standings computed from it',
      dommy: 'the rows, kept by key and moved when a car passes',
      'dommy-kit': 'flip slides the rows, later times the flaps, media keeps them still under reduced motion',
    } satisfies Record<BoardPackage, string>,
  },
  packages: {
    title: 'Packages',
    lead: 'In layers: each layer is built only on the layers above it. Sizes are minified and gzipped, with what a package uses.',
    pointHint: 'Point at a package to see what it stands on.',
    layer: 'Layer',
  },
};

export type HomeText = typeof en;

export const homeText = localized(en, () => import('./home.text.ru').then((module) => module.ru));
