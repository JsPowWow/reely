import { batch, computed, effect, signal } from '@reely/signals';

import { say, t } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

const price = 12;

const euros = (amount: number): string => `€${amount.toFixed(2)}`;

// The total is computed from the quantity and the discount.
// The bulk button changes both inside one `batch`, so the
// effect that saves the draft runs once, not twice.
export const OrderTotal = (): Node => {
  const quantity = signal(1);
  const discount = signal(0);
  const total = computed(() => quantity.value * price * (1 - discount.value));
  const saved = signal({ saves: 0, quantity: 0, discount: 0 });
  let saves = 0;
  effect(() => {
    saves += 1;
    saved.value = { saves, quantity: quantity.value, discount: discount.value };
  });
  const orderForTeam = (): void =>
    batch(() => {
      quantity.value = 10;
      discount.value = 0.1;
    });

  const draft = (): string => {
    const { saves: count, ...order } = saved.value;
    const off =
      order.discount > 0
        ? say(', {percent}% off', { percent: order.discount * 100 })
        : '';
    return say(
      count === 1
        ? 'Draft saved {count} time: {line}'
        : 'Draft saved {count} times: {line}',
      { count, line: `${order.quantity} × ${euros(price)}${off}` }
    );
  };

  return (
    <div className={css.stack}>
      <p className={css.badge}>
        <output>{() => euros(total.value)}</output>
      </p>
      <div className={css.row}>
        <button type='button' onClick={() => (quantity.value += 1)}>
          {t('One more')}
        </button>
        <button type='button' onClick={orderForTeam}>
          {t('Order 10 for the team')}
        </button>
      </div>
      <p className={css.note}>{draft}</p>
    </div>
  );
};
