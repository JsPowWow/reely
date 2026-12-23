import { signal } from '@reely/dommy';

import { say, t } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

const maxLength = 15;

// Each value in the markup is bound to the one text node
// that shows it: a keystroke edits those two, nothing else.
export const LivePreview = (): Node => {
  const username = signal('maria');
  const left = (): number => maxLength - username.value.length;

  return (
    <div className={css.stack}>
      <label className={css.field}>
        {t('Username')}
        <input
          value={username}
          maxLength={maxLength}
          onInput={(event) => (username.value = event.currentTarget.value)}
        />
      </label>
      <p className={css.badge}>
        example.com/@{() => username.value || say('you')}
      </p>
      <p className={css.note}>
        {() =>
          say(
            left() === 1 ? '{count} character left' : '{count} characters left',
            { count: left() }
          )
        }
      </p>
    </div>
  );
};
