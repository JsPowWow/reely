import { forEachSettled, messageOf } from '@reely/basics';
import { signal } from '@reely/dommy';

import { say, t, type DemoWord } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

import own from './demos.module.css';

interface Tracker {
  name: DemoWord;
  shows: () => string;
  track: VoidFunction;
}

const counting = (name: DemoWord): Tracker => {
  const events = signal(0);
  return {
    name,
    shows: () =>
      say(events.value === 1 ? '{count} event' : '{count} events', {
        count: events.value,
      }),
    track: (): void => {
      events.value += 1;
    },
  };
};

const blocked = (name: DemoWord): Tracker => ({
  name,
  shows: t('blocked'),
  track: (): never => {
    throw new Error(say('Blocked by an ad blocker'));
  },
});

// One tracker blocked in the visitor's browser must not cost
// the others the order: `forEachSettled` calls every one,
// then throws the error once each has had its turn.
export const AnalyticsTrackers = (): Node => {
  const trackers = [
    counting('Product analytics'),
    blocked('Ads pixel'),
    counting('Data warehouse'),
  ];
  const problem = signal('');

  const placeOrder = (): void => {
    try {
      forEachSettled(trackers, ({ track }) => track());
      problem.value = '';
    } catch (error) {
      problem.value = say('Reported to the rest. {message}.', {
        message: messageOf(error),
      });
    }
  };

  return (
    <div className={css.stack}>
      <ul className={own.screens}>
        {trackers.map(({ name, shows }) => (
          <li>
            {t(name)}
            <output>{shows}</output>
          </li>
        ))}
      </ul>
      <button type='button' className={css.solid} onClick={placeOrder}>
        {t('Place the order')}
      </button>
      <p className={css.note}>{problem}</p>
    </div>
  );
};
