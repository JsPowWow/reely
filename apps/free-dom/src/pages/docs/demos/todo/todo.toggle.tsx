import { For, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

import { say, sayName, t, wordName } from '../../../../demo/demo.words';

import css from './todo.module.css';

interface Todo {
  id: number;
  title: string;
  done: Signal<boolean>;
}

const createTodo = (id: number, title: string): Todo => ({
  id,
  title,
  done: signal(false),
});

export const TodoToggle = (): Node => {
  const todos = signal<readonly Todo[]>([
    createTodo(1, 'Buy tyres'),
    createTodo(2, 'Check the fuel'),
  ]);

  const remove = (id: number): void => {
    todos.value = todos.value.filter((todo) => todo.id !== id);
  };

  return (
    <ul className={css.list}>
      <For each={todos} by={(todo) => todo.id}>
        {(item) => {
          const { id, title, done } = item();
          return (
            <li className={css.item}>
              <label
                className={() =>
                  done.value ? `${css.label} ${css.done}` : css.label
                }
              >
                <input
                  type='checkbox'
                  checked={done}
                  onChange={(event) =>
                    (done.value = event.currentTarget.checked)
                  }
                />
                {wordName(title)}
              </label>
              <button
                type='button'
                aria={{
                  ariaLabel: () =>
                    say('Remove {title}', { title: sayName(title) }),
                }}
                onClick={() => remove(id)}
              >
                {t('Remove')}
              </button>
            </li>
          );
        }}
      </For>
    </ul>
  );
};
