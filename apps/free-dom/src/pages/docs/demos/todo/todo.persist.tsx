import { effect, For, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

import { say, sayName, t, wordName } from '../../../../demo/demo.words';

import css from './todo.module.css';

interface Todo {
  id: number;
  title: string;
  done: Signal<boolean>;
}

// #region focus
// what is stored: the same task without its signal
interface SavedTodo {
  id: number;
  title: string;
  done: boolean;
}

const key = 'reely-todo';

const load = (): readonly Todo[] => {
  const saved = localStorage.getItem(key);
  const tasks: readonly SavedTodo[] =
    saved === null
      ? [
          { id: 1, title: 'Buy tyres', done: false },
          { id: 2, title: 'Check the fuel', done: false },
        ]
      : JSON.parse(saved);
  return tasks.map(({ id, title, done }) => ({
    id,
    title,
    done: signal(done),
  }));
};

// saves at once, then after every change and tick
const keepSaved = (todos: Signal<readonly Todo[]>): void => {
  effect(() => {
    const tasks: readonly SavedTodo[] = todos.value.map(
      ({ id, title, done }) => ({ id, title, done: done.value })
    );
    localStorage.setItem(key, JSON.stringify(tasks));
  });
};
// #endregion

export const TodoPersist = (): Node => {
  const todos = signal(load());
  const draft = signal('');
  let field: HTMLInputElement | undefined;
  let lastId = Math.max(0, ...todos.peek().map((todo) => todo.id));

  keepSaved(todos);

  const add = (event: Event): void => {
    event.preventDefault();
    const title = draft.value.trim();
    if (title === '') return;
    todos.value = [
      ...todos.value,
      { id: ++lastId, title, done: signal(false) },
    ];
    draft.value = '';
  };

  const remove = (id: number, button: Element): void => {
    const row = button.closest('li');
    const near = row?.nextElementSibling ?? row?.previousElementSibling;
    todos.value = todos.value.filter((todo) => todo.id !== id);
    // the button has gone with its row: hand the focus on
    (near?.querySelector('button') ?? field)?.focus();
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
          elementRef={(element) => (field = element)}
        />
        <button>{t('Add')}</button>
      </form>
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
                  onClick={(event) => remove(id, event.currentTarget)}
                >
                  {t('Remove')}
                </button>
              </li>
            );
          }}
        </For>
      </ul>
    </div>
  );
};
