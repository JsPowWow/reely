import { signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

import css from '../demos.module.css';

// The view under test takes its signal, so a test can write it.
export const TicketTotal = ({ tickets }: { tickets: Signal<number> }): Node => (
  <p className={css.plate}>
    Tickets: {tickets}, total €{() => tickets.value * 12}
  </p>
);

export const TicketOrder = (): Node => {
  const tickets = signal(1);
  return (
    <div className={css.row}>
      <TicketTotal tickets={tickets} />
      <button onClick={() => (tickets.value += 1)}>Add a ticket</button>
    </div>
  );
};
