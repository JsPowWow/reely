import { onCleanup, signal } from '@reely/dommy';
import { ObjectStore } from '@reely/simple-store';

import { say, t, type DemoWord } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

const heard = (who: DemoWord, count: number): string =>
  say(
    count === 1 ? '{who} heard {count} change' : '{who} heard {count} changes',
    {
      who: say(who),
      count,
    }
  );

// The store has no signals: each view subscribes by hand. The coupon
// banner follows a `select` of the coupon, so adding an item
// never reaches it, and the same coupon twice is no change.
export const CartStore = (): Node => {
  const cart = new ObjectStore({ items: 0, coupon: '' });
  const coupon = cart.select(({ coupon: code }) => code);
  const items = signal(0);
  const applied = signal('');
  const badgeHeard = signal(0);
  const bannerHeard = signal(0);

  // the signals only carry what was heard to the text, which also follows the language
  onCleanup(
    cart.on('changed', (state) => {
      items.value = state.items;
      badgeHeard.value += 1;
    })
  );
  onCleanup(
    coupon.on('changed', (code) => {
      applied.value = code;
      bannerHeard.value += 1;
    })
  );
  const badge = (): string =>
    say(items.value === 1 ? '{count} item' : '{count} items', {
      count: items.value,
    });
  const banner = (): string =>
    applied.value === ''
      ? say('No coupon')
      : say('{code}: 10% off', { code: applied.value });

  return (
    <div className={css.stack}>
      <p className={css.badge}>
        {badge}, {banner}
      </p>
      <div className={css.row}>
        <button
          type='button'
          onClick={() => cart.set(({ items }) => ({ items: items + 1 }))}
        >
          {t('Add an item')}
        </button>
        <button type='button' onClick={() => cart.set({ coupon: 'SPRING10' })}>
          {t('Apply SPRING10')}
        </button>
        <button type='button' onClick={() => cart.set({ coupon: '' })}>
          {t('Remove the coupon')}
        </button>
      </div>
      <p className={css.note}>{() => heard('The badge', badgeHeard.value)}</p>
      <p className={css.note}>
        {() => heard('The coupon banner', bannerHeard.value)}
      </p>
    </div>
  );
};
