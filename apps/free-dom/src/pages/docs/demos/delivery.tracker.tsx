import { Show, signal } from '@reely/dommy';

import { say, t } from '../../../demo/demo.words';

import css from './demos.module.css';

// `Show` swaps the branch only when the truthiness of
// `when` changes; the stops update inside it.
export const DeliveryTracker = (): Node => {
  const stopsAway = signal(5);
  const deliveredAt = signal<string | null>(null);

  return (
    <div className={css.row}>
      <Show
        when={deliveredAt}
        fallback={
          <p className={css.pending}>
            {t('Out for delivery,')}{' '}
            {() => say('{count} stops away', { count: stopsAway.value })}
          </p>
        }
      >
        <p className={css.plate}>
          {t('Delivered at')} {deliveredAt}
        </p>
      </Show>
      <button
        onClick={() => (stopsAway.value -= 1)}
        disabled={() => deliveredAt.value !== null || stopsAway.value === 2}
      >
        {t('Next stop')}
      </button>
      <button
        onClick={() => {
          if (deliveredAt.value === null) {
            deliveredAt.value = '14:32';
          } else {
            // the next parcel starts five stops away; the
            // hidden fallback hears the new count at once
            stopsAway.value = 5;
            deliveredAt.value = null;
          }
        }}
      >
        {() => say(deliveredAt.value === null ? 'Deliver' : 'Send another')}
      </button>
    </div>
  );
};
