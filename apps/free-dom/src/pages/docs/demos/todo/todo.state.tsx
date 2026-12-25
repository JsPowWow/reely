import { signal } from '@reely/dommy';

import { say, t } from '../../../../demo/demo.words';

import css from './todo.module.css';

// #region focus
export const TodoState = (): Node => {
  const todos = signal<readonly string[]>(['Buy tyres']);

  return (
    <div className={css.row}>
      <p className={css.status}>
        {() => say('Tasks: {count}', { count: todos.value.length })}
      </p>
      <button
        onClick={() => (todos.value = [...todos.value, 'Check the fuel'])}
      >
        {t('Add one')}
      </button>
    </div>
  );
};
// #endregion
