import { For, signal } from '@reely/dommy';

import { sayName, t } from '../../../../demo/demo.words';

import css from './todo.module.css';

interface Todo {
  id: number;
  title: string;
}

export const TodoList = (): Node => {
  const todos = signal<readonly Todo[]>([
    { id: 1, title: 'Buy tyres' },
    { id: 2, title: 'Check the fuel' },
    { id: 3, title: 'Clean the visor' },
  ]);

  return (
    <div className={css.row}>
      <ul className={css.list}>
        <For each={todos} by={(todo) => todo.id}>
          {(todo) => (
            <li className={css.item}>{() => sayName(todo().title)}</li>
          )}
        </For>
      </ul>
      <button onClick={() => (todos.value = [...todos.value].reverse())}>
        {t('Reverse')}
      </button>
    </div>
  );
};
