import { mount } from '@reely/dommy';

import { sitePackages } from '../site/site.packages';
import { allExamples } from '../testing/package.testing';
import { DocsPage } from './docs/docs.page';
import { docTopics } from './docs/docs.topics';
import { DommyPage } from './dommy/dommy.page';
import { PackagePage } from './package/package.page';

// What each demo's listing is about: the folded window must show it, pane by pane.
const dommy = {
  'live.preview.tsx': 'signal(',
  'real.element.ts': '.animate(',
  'keyed.notes.tsx': '<For',
  'api.search.tsx': '<Await',
};

const docs: Record<string, Record<string, string>> = {
  'getting-started': { 'like.button.tsx': 'signal(' },
  'first-app': {
    'todo.app.tsx': 'computed(',
    'todo.state.tsx': 'signal<',
    'todo.list.tsx': '<For',
    'todo.add.tsx': 'preventDefault',
    'todo.toggle.tsx': 'done.value',
    'todo.persist.tsx': 'JSON.stringify',
  },
  elements: { 'step2.jsx.tsx': '<section' },
  components: { 'step3.components.tsx': '<LinkItem' },
  signals: { 'step8.derived.ts': 'computed(' },
  bindings: { 'step9.getter.ts': 'disabled' },
  batch: { 'step11.batch.ts': 'batch(' },
  lists: { 'step12.keyed-list.tsx': '<For', 'pipeline.runs.tsx': '<Keyed' },
  conditions: { 'delivery.tracker.tsx': '<Show' },
  async: { 'exchange.rate.tsx': '<Await' },
  lifecycle: { 'stopwatch.tsx': 'mount(' },
  routing: { 'shop.routes.tsx': 'defineRoutes(' },
  advanced: {
    'delivery.cost.tsx': 'const cost',
    'flavours.tsx': 'value = event',
    'star.rating.tsx': 'on:rating-change',
    'sale.price.tsx': '<Show',
    'coupon.hint.tsx': '<Show',
    'play.counter.tsx': 'effect(',
    'address.view.tsx': 'onCleanup(',
    'slide.caption.tsx': 'later(',
  },
  testing: { 'ticket.total.tsx': 'TicketTotal' },
  performance: { 'step13.five-hundred.tsx': '<For' },
};

const packages: Record<string, Record<string, string>> = {
  basics: { 'analytics.trackers.tsx': 'forEachSettled(' },
  signals: { 'order.total.tsx': 'batch(' },
  router: {
    'mail.client.ts': 'defineRoutes(',
    'settings.lazy.ts': 'fail:',
    'shop.search.ts': "query.get('q')",
    'account.guard.ts': 'signedIn',
    'photo.gallery.ts': 'router.navigate(',
    'help.widget.tsx': '<Router',
    'currency.prices.tsx': 'keep={',
    'files.browser.tsx': "'/drive/*path'",
    'issues.board.tsx': "query.get('state')",
  },
  'dommy-kit': { 'reader.settings.tsx': 'persisted<', 'live.standings.tsx': 'throttled(' },
  emitter: { 'app.notices.tsx': 'new EventEmitter' },
  queue: { 'pit.crews.tsx': 'new AsyncQueue' },
  'state-machine': { 'start.lights.tsx': 'createStateMachine<' },
  'simple-store': { 'cart.store.tsx': '.select(' },
  logger: { 'checkout.log.tsx': "scopedLogger('checkout')" },
  async: { 'rates.retry.tsx': 'retry(' },
  colors: { 'brand.button.tsx': 'lighten(brand' },
  strings: { 'post.slugs.tsx': 'slugify(' },
};

/** The text each demo pane of a page shows while folded, by its caption. */
const shownPanes = (view: () => Node): Map<string, string> => {
  const host = document.createElement('div');
  const dispose = mount(host, view);
  const panes = new Map(
    Array.from(host.querySelectorAll('figure + div'), (panel) => [
      panel.querySelector('p span:last-child')?.textContent ?? '',
      Array.from(panel.querySelectorAll<HTMLElement>('pre code > *'))
        .filter((row) => !row.hidden)
        .map((row) => row.textContent)
        .join(''),
    ])
  );
  dispose();
  return panes;
};

const expectHeadlines = (view: () => Node, headlines: Record<string, string>): void => {
  const panes = shownPanes(view);

  expect([...panes.keys()]).toEqual(Object.keys(headlines));
  for (const [caption, headline] of Object.entries(headlines)) {
    expect(panes.get(caption), caption).toContain(headline);
  }
};

describe('a folded demo listing shows what its section is about', () => {
  it('on the dommy page', () => {
    expectHeadlines(() => <DommyPage />, dommy);
  });

  it.each(docTopics.map(({ slug }) => slug))('on the docs topic %s', (slug) => {
    expectHeadlines(() => <DocsPage slug={slug} />, docs[slug] ?? {});
  });

  it.each(sitePackages.filter((name) => name !== 'dommy'))('on the page of %s', (name) => {
    expectHeadlines(() => <PackagePage name={name} examples={allExamples[name]} />, packages[name] ?? {});
  });
});
