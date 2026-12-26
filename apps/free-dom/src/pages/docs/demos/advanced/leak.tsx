import { Show, signal } from '@reely/dommy';
import { subscriberCount } from '@reely/signals/testing';

import { t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

// A node built in a click handler has no owner: taking it
// off the page does not unsubscribe it.
export const Leak = (): Node => {
  const score = signal(0);
  const listening = signal(0);
  const shown = signal(false);
  const Score = (): Node => <output className={css.value}>{score}</output>;
  const slot = <div />;
  // how many bindings still read
  // `score`, asked after each click
  const count = (): number => (listening.value = subscriberCount(score));

  // #region focus
  const toggleWithShow = (): void => {
    shown.value = !shown.value; // `Show` builds under an owner of its own
    count();
  };
  const toggleByHand = (): void => {
    if (slot.firstChild) slot.textContent = '';
    else slot.appendChild(<Score />); // nothing owns this binding
    count();
  };
  // #endregion

  return (
    <div className={css.row}>
      <button onClick={toggleWithShow}>{t('Toggle with Show')}</button>
      <button onClick={toggleByHand}>{t('Toggle by hand')}</button>
      <Show when={shown}>{() => <Score />}</Show>
      {slot}
      <p className={css.status}>
        {t('Still listening:')} <span data-listening>{listening}</span>
      </p>
    </div>
  );
};
