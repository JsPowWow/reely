import { Show, button, signal } from '@reely/dommy';
import { later } from '@reely/dommy-kit';

import { t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

// A component runs before its nodes are in the document;
// `later(0)` runs once they are.
export const PauseMenu = (): Node => {
  const paused = signal(false);

  const Menu = (): Node => {
    const resume = button(
      { type: 'button', onClick: () => (paused.value = false) },
      t('Resume')
    );
    later(0, () => resume.focus());
    return (
      <div className={css.row}>
        <p className={css.plate}>{t('Paused')}</p>
        {resume}
      </div>
    );
  };

  return (
    <div className={css.row}>
      <button onClick={() => (paused.value = true)}>{t('Pause')}</button>
      <Show when={paused}>{() => <Menu />}</Show>
    </div>
  );
};
