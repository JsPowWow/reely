import { localized } from '../i18n/localized';

import type { SitePackage } from './site.packages';

// what the home page's plates (`short`) and each package's page (`why`) say of a package
const en = {
  gzip: 'gzip, with what it uses',
  wholePackage: 'gzip, whole package',
  builtOn: 'Built on',
  standsAlone: 'Stands on its own',
  why: {
    basics:
      'Typed guards and error helpers: hasSome, isPlainObject, and forEachSettled, which calls every callback even when one throws.',
    signals:
      'Reactive signal, computed, effect and batch. An owner, such as a mounted view, releases what was subscribed under it. No DOM.',
    router:
      'Typed routes, lazy pages, links and Back taken over, scroll and focus where the reader expects them, and settings like ?lang that stay in the address. Any app, no framework.',
    dommy: 'Tag factories and JSX that return real DOM nodes; a signal updates only the node bound to it.',
    'dommy-kit':
      'Browser helpers over signals: media, size, canvasFit, throttled, debounced, persisted, listen, hold, later, flip. Each stops with its render.',
    emitter: 'A typed event emitter: a listener that throws does not keep the others from hearing.',
    queue: 'Task queues: SyncQueue runs each task to completion, AsyncQueue runs a few at a time.',
    'state-machine':
      'A finite state machine with a config that reads like XState’s; an event a state does not take is refused.',
    'simple-store':
      'Stores you subscribe to by hand: a value, or a plain object changed a few fields at a time; select follows one part.',
    logger: 'Console loggers by scope; a named scope stays silent until you enable it.',
    async: 'Retries with backoff, a timeout per attempt and an abort signal, for one task or several.',
    colors: 'Mix, lighten and darken colours, give them an alpha, and measure their contrast for WCAG.',
    strings: 'Text helpers: capitalize every word, slugify a title into a URL and pick the plural form for a count.',
  } satisfies Record<SitePackage, string>,
  short: {
    basics: 'Typed guards and error helpers.',
    signals: 'Reactive values, computed and effects.',
    router: 'Typed routes and lazy pages, no framework.',
    dommy: 'Real DOM nodes, updated in place by signals.',
    'dommy-kit': 'Browser helpers over signals.',
    emitter: 'A typed event emitter.',
    queue: 'Task queues, one at a time or a few.',
    'state-machine': 'A typed finite state machine.',
    'simple-store': 'Stores you subscribe to by hand.',
    logger: 'Console loggers by scope.',
    async: 'Retry with backoff, timeouts and abort.',
    colors: 'Mix colours and check their contrast.',
    strings: 'Capitalize, slugify and plural forms.',
  } satisfies Record<SitePackage, string>,
};

export type PackagesText = typeof en;

export const packagesText = localized(en, () => import('./packages.text.ru').then((module) => module.ru));
