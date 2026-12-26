import {
  currentPath,
  defineRoutes,
  href,
  pageLoading,
  Router,
} from '@reely/dommy/router';
import type { Page, RouterHistory } from '@reely/dommy/router';

import { say, t, type DemoWord } from '../../../demo/demo.words';

import css from './demos.module.css';

/** How long an item takes to load. */
export const itemDelay = 600;

const paths = { list: '/', item: '/items/:id' } as const;

interface Item {
  id: string;
  name: DemoWord;
  euros: number;
}

const items: readonly Item[] = [
  { id: '1', name: 'Oak desk lamp', euros: 59 },
  { id: '2', name: 'Beech chair', euros: 89 },
  { id: '3', name: 'Steel kettle', euros: 45 },
  { id: '4', name: 'Linen rug', euros: 120 },
  { id: '5', name: 'Wool blanket', euros: 75 },
  { id: '6', name: 'Cork board', euros: 18 },
  { id: '7', name: 'Glass carafe', euros: 24 },
  { id: '8', name: 'Ash shelf', euros: 39 },
];

// stands in for `fetch('/api/items/' + id)`: it answers later,
// and fails the first time it is asked for the kettle
const itemServer = (): ((id: string) => Promise<Item | undefined>) => {
  let down = true;
  return (id): Promise<Item | undefined> =>
    new Promise((answer, fail) =>
      setTimeout((): void => {
        if (id === '3' && down) {
          down = false;
          fail(new Error('503 Service Unavailable'));
        } else {
          answer(items.find((item) => item.id === id));
        }
      }, itemDelay)
    );
};

const List = (): Node => (
  <div>
    <h3>{t('Items')}</h3>
    <ul className={css.items}>
      {items.map(({ id, name }) => (
        <li>
          <a href={href(paths.item, { id })}>{t(name)}</a>
          <a
            href={`${href(paths.item, { id })}#delivery`}
            aria={{
              ariaLabel: () => say('Delivery of {name}', { name: say(name) }),
            }}
          >
            {t('Delivery')}
          </a>
        </li>
      ))}
      <li>
        <a href={href(paths.item, { id: '99' })}>{t('A discontinued item')}</a>
      </li>
    </ul>
  </div>
);

const Details = ({ name, euros, back }: Item & { back: () => void }): Node => (
  <div>
    <button type='button' onClick={back}>
      {t('Back to the list')}
    </button>
    <h3>{t(name)}</h3>
    <p>€{euros}</p>
    <p>{t('Made in a small workshop, one batch at a time.')}</p>
    <p>{t('Check the measurements before you order.')}</p>
    <p>{t('Wipe it with a damp cloth; no soap is needed.')}</p>
    <p>{t('It comes with a two-year guarantee.')}</p>
    <h4 id='delivery'>{t('Delivery')}</h4>
    <p>{t('Two working days, or the next day before 14:00.')}</p>
  </div>
);

const NotFound = ({ id }: { id: string }): Node => (
  <div>
    <h3>{t('Not found')}</h3>
    <p>{t('No item has the id {id}.', { id })}</p>
    <a href={href(paths.list)}>{t('All items')}</a>
  </div>
);

interface CatalogueProps {
  /** Left out in an app: the router then uses the browser's history. */
  history?: RouterHistory;
  back?: () => void;
}

// In an app this is `<Catalogue />`. This page passes a history of
// its own, so that the demo keeps to its box.
export const Catalogue = ({
  history,
  back = (): void => window.history.back(),
}: CatalogueProps): Node => {
  const fetchItem = itemServer();
  const path = history?.path ?? currentPath;
  const loading = history?.loading ?? pageLoading;

  // #region focus
  const routes = defineRoutes({
    [paths.list]: () => List,
    // `async`: the item is here before its page is shown, so the
    // router finds `#delivery` in it
    [paths.item]: async ({ id }): Promise<Page> => {
      const item = await fetchItem(id);
      return item
        ? (): Node => <Details {...item} back={back} />
        : (): Node => <NotFound id={id} />;
    },
  });

  return (
    <div className={css.catalogue}>
      <p role='status' className={css.loading}>
        {() => (loading() ? say('Loading the item…') : '')}
      </p>
      <div className={css.pages}>
        <Router
          routes={routes}
          history={history}
          catch={() => (
            <div role='alert'>
              <h3>{t('Something went wrong')}</h3>
              <p>{t('The item did not load.')}</p>
              {/* a link to the failed address loads it again */}
              <a href={path()}>{t('Try again')}</a>
            </div>
          )}
        />
      </div>
    </div>
  );
  // #endregion
};
