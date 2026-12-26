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

  let list: HTMLUListElement | undefined;

  const remove = (id: number, button: Element): void => {
    const row = button.closest('li');
    const near = row?.nextElementSibling ?? row?.previousElementSibling;
    todos.value = todos.value.filter((todo) => todo.id !== id);
    // the button has gone with its row: hand the focus on
    (near?.querySelector('button') ?? list)?.focus();
  };

  return (
    // `tabIndex` lets the emptied list take the focus
    <ul
      className={css.list}
      tabIndex={-1}
      elementRef={(element) => (list = element)}
    >
      <For each={todos} by={(todo) => todo.id}>
        {(item) => {
          // #region focus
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
                onClick={(event) => remove(id, event.currentTarget)}
              >
                {t('Remove')}
              </button>
            </li>
          );
          // #endregion
        }}
      </For>
    </ul>
  );
};
