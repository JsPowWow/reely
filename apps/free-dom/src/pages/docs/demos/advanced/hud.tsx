import { computed, signal } from '@reely/dommy';

import { say, t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

// `shown` reads health or ammo, never both, so only that
// one can run it again.
export const Hud = (): Node => {
  const view = signal<'health' | 'ammo'>('health');
  const health = signal(100);
  const ammo = signal(30);
  const runs = signal(0);

  const shown = computed(() => {
    // only this demo counts here:
    // keep a computed free of writes
    runs.value = runs.peek() + 1;
    return view.value === 'health' ? health.value : ammo.value;
  });

  return (
    <div className={css.row}>
      <button onClick={() => (health.value -= 10)}>{t('Take damage')}</button>
      <button onClick={() => (ammo.value -= 1)}>{t('Shoot')}</button>
      <button
        onClick={() =>
          (view.value = view.value === 'health' ? 'ammo' : 'health')
        }
      >
        {t('Switch view')}
      </button>
      <span>{() => say(view.value === 'health' ? 'Health' : 'Ammo')}</span>
      <output className={css.value}>{shown}</output>
      <p className={css.status}>
        {t('Recalculated:')} <span data-runs>{runs}</span>
      </p>
    </div>
  );
};
