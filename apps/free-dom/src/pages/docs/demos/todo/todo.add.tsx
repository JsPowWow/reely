import { For, signal } from '@reely/dommy';

import { sayName, t } from '../../../../demo/demo.words';

import css from './todo.module.css';

interface Todo {
  id: number;
  title: string;
}

let lastId = 0;
const createTodo = (title: string): Todo => ({ id: ++lastId, title });

export const TodoAdd = (): Node => {
  const todos = signal<readonly Todo[]>([createTodo('Buy tyres')]);
  const draft = signal('');

  const add = (event: Event): void => {
    event.preventDefault();
    const title = draft.value.trim();
    if (title === '') return;
    todos.value = [...todos.value, createTodo(title)];
    draft.value = '';
  };

  return (
    <div className={css.row}>
      <form className={css.row} onSubmit={add}>
        <input
          className={css.field}
          aria={{ ariaLabel: t('New todo') }}
          placeholder={t('What needs doing?')}
          value={draft}
          onInput={(event) => (draft.value = event.currentTarget.value)}
        />
        <button>{t('Add')}</button>
      </form>
      <ul className={css.list}>
        <For each={todos} by={(todo) => todo.id}>
          {(todo) => (
            <li className={css.item}>{() => sayName(todo().title)}</li>
          )}
        </For>
      </ul>
    </div>
  );
};
