import { signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

import { t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

// The view under test takes its
// signal, so a test can write it.
export const TicketTotal = ({ tickets }: { tickets: Signal<number> }): Node => (
  <p className={css.plate}>
    {t('Tickets:')} {tickets}
    {t(', total €')}
    {() => tickets.value * 12}
  </p>
);

export const TicketOrder = (): Node => {
  const tickets = signal(1);
  return (
    <div className={css.row}>
      <TicketTotal tickets={tickets} />
      <button onClick={() => (tickets.value += 1)}>{t('Add a ticket')}</button>
    </div>
  );
};
