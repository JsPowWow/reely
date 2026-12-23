import {
  defineRoutes,
  followLinks,
  href,
  memoryHistory,
  startRouter,
} from '@reely/router';
import { effect } from '@reely/signals';

import { follow, say, word, type DemoWord } from '../../../../demo/demo.words';
import examples from '../../../../demo/examples.module.css';
import { addressOf, frame, markCurrent } from './frame';
import { el } from './vanilla.dom';

import css from './router.module.css';

// a page here is the function that makes its view
type Page = () => Node;

const paths = { tab: '/settings/:tab' } as const;

const tabs = ['profile', 'billing', 'notifications', 'reports'] as const;

// stands in for `import('./billing.page')`: the chunk arrives after `ms`
const chunk = <T>(ms: number, page: T): Promise<T> =>
  new Promise((loaded) => setTimeout(loaded, ms, page));

const tabPage =
  (title: DemoWord, text: DemoWord): Page =>
  () =>
    el('div', {}, el('h2', {}, word(title)), el('p', {}, word(text)));

export const LazySettings = (): Node => {
  const menu = tabs.map((tab) =>
    el('a', { href: href(paths.tab, { tab }) }, word(tab))
  );
  const { app, address, page } = frame(menu);
  const log = el('ol', { className: css.log });
  const note = (line: Node): void => void log.append(el('li', {}, line));
  const loaded =
    (tab: DemoWord) =>
    (view: Page): Page => {
      note(
        follow(document.createTextNode(''), (node) => {
          node.data = say('{tab} loaded', { tab: say(tab) });
        })
      );
      return view;
    };
  const history = memoryHistory(href(paths.tab, { tab: 'profile' }));
  // the links of the frame go to this history, not to the site's
  followLinks(app, history.navigate);

  // #region focus
  const routes = defineRoutes({
    [paths.tab]: ({ tab }) => {
      switch (tab) {
        case 'profile':
          return tabPage('Profile', 'Shipped with the app: no wait.');
        case 'billing':
          return chunk(
            1500,
            tabPage('Billing', 'Its own chunk, 1.5 s away.')
          ).then(loaded(tab));
        case 'notifications':
          return chunk(
            500,
            tabPage('Notifications', 'Its own chunk, 0.5 s away.')
          ).then(loaded(tab));
        case 'reports':
          return chunk(700, undefined).then(() =>
            Promise.reject(new Error(say('The reports chunk did not load.')))
          );
        default:
          return undefined;
      }
    },
  });

  const router = startRouter(routes, {
    history,
    show: (view) => {
      address.textContent = addressOf(history.url());
      note(word('{address} shown', { address: address.textContent }));
      page.replaceChildren(view());
      return page;
    },
    fail:
      (error): Page =>
      () =>
        el(
          'div',
          {},
          el('h2', {}, word('Could not open the page')),
          el('p', { className: css.failed }, error.message)
        ),
  });
  // #endregion

  effect(() => markCurrent(menu, router.path()));
  // the page shown stays while the next one loads: the bar under the address says one is coming
  effect(() => app.setAttribute('aria-busy', String(router.loading())));

  return el('div', { className: examples.stack }, app, log);
};
