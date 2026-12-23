import { darken, getContrastRatio, lighten } from '@reely/colors';
import { signal } from '@reely/dommy';

import { say, t } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

import own from './demos.module.css';

// One brand colour gives the whole button: lighter on hover,
// darker when pressed, and black or white text, whichever
// contrasts more. WCAG AA asks for 4.5:1.
export const BrandButton = (): Node => {
  const brand = signal('#2563eb');
  const onBlack = (): number => getContrastRatio('#000000', brand.value);
  const onWhite = (): number => getContrastRatio('#ffffff', brand.value);
  const text = (): 'black' | 'white' =>
    onBlack() > onWhite() ? 'black' : 'white';
  const label = (): string => say(text() === 'black' ? 'Black' : 'White');
  const ratio = (): number => Math.max(onBlack(), onWhite());

  return (
    <div className={css.stack}>
      <label className={css.field}>
        {t('Brand colour')}
        <input
          type='color'
          className={own.swatch}
          value={brand}
          onInput={(event) => (brand.value = event.currentTarget.value)}
        />
      </label>
      <button
        type='button'
        className={own.brand}
        data-text={text}
        styles={{
          // #region focus
          '--brand': brand,
          '--hover': () => lighten(brand.value, 10),
          '--active': () => darken(brand.value, 10),
          color: text,
          // #endregion
        }}
      >
        {t('Start free trial')}
      </button>
      <p className={css.note}>
        {() =>
          say('{colour} text, {ratio}:1, ', {
            colour: label(),
            ratio: ratio().toFixed(2),
          })
        }
        {() => say(ratio() >= 4.5 ? 'passes WCAG AA' : 'fails WCAG AA')}
      </p>
    </div>
  );
};
