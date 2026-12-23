import { signal } from '@reely/dommy';

import { say, t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

const flavours = [
  'Chocolate',
  'Coconut',
  'Mint',
  'Strawberry',
  'Vanilla',
] as const;

// `list` has no settable property, so it is an attribute; `value` is live state, a property.
export const Flavours = (): Node => {
  const choice = signal('');

  return (
    <div className={css.row}>
      <label className={css.field}>
        {t('Choose a flavour')}
        <input
          list='flavours'
          onInput={(event) => (choice.value = event.currentTarget.value)}
        />
      </label>
      <datalist id='flavours'>
        {flavours.map((flavour) => (
          <option value={t(flavour)} />
        ))}
      </datalist>
      <p className={css.status}>
        {t('You chose:')}{' '}
        <output>{() => choice.value || say('nothing yet')}</output>
      </p>
    </div>
  );
};
