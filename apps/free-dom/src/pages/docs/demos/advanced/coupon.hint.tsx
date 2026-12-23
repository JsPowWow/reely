import { Show, signal } from '@reely/dommy';

import { t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

// `Show` swaps the paragraph only when the code turns empty or not; typing edits one text node.
export const CouponHint = (): Node => {
  const coupon = signal('');

  return (
    <div className={css.row}>
      <label className={css.field}>
        {t('Coupon')}
        <input
          onInput={(event) => (coupon.value = event.currentTarget.value)}
        />
      </label>
      <Show
        when={() => coupon.value.trim() !== ''}
        fallback={() => (
          <p className={css.pending}>{t('Have a coupon? Enter it here.')}</p>
        )}
      >
        {() => (
          <p className={css.plate}>
            <b>{coupon}</b> {t('will be applied at checkout')}
          </p>
        )}
      </Show>
    </div>
  );
};
