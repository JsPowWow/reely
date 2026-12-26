import { computed, For, Show, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

import { say, sayName, t, wordName } from '../../../../demo/demo.words';

import css from './todo.module.css';

interface Todo {
  id: number;
  title: string;
  done: Signal<boolean>;
}

type Filter = 'All' | 'Active' | 'Done';

const filters: readonly Filter[] = ['All', 'Active', 'Done'];

let lastId = 0;
const createTodo = (title: string): Todo => ({
  id: ++lastId,
  title,
  done: signal(false),
});

export const TodoApp = (): Node => {
  const todos = signal<readonly Todo[]>([
    createTodo('Buy tyres'),
    createTodo('Check the fuel'),
  ]);
  const filter = signal<Filter>('All');
  const draft = signal('');
  let field: HTMLInputElement | undefined;

  // #region focus
  // `done` is read only when a filter needs it, so in "All"
  // a tick leaves the list alone
  const visible = computed(() =>
    todos.value.filter(
      (todo) =>
        filter.value === 'All' || todo.done.value === (filter.value === 'Done')
    )
  );
  const remaining = computed(
    () => todos.value.filter((todo) => !todo.done.value).length
  );
  // #endregion

  const add = (event: Event): void => {
    event.preventDefault();
    const title = draft.value.trim();
    if (title === '') return;
    todos.value = [...todos.value, createTodo(title)];
    draft.value = '';
  };

  // a change can take the row of `control` off the list, and the focus with it:
  // hand it to the same control of the next row, the one before, or the field
  const keepFocus = (control: Element, change: VoidFunction): void => {
    const row = control.closest('li');
    const near = row?.nextElementSibling ?? row?.previousElementSibling;
    change();
    if (row?.parentNode === null) {
      (near?.querySelector<HTMLElement>(control.localName) ?? field)?.focus();
    }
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
        <For each={visible} by={(todo) => todo.id}>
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
                    onChange={(event) => {
                      const box = event.currentTarget;
                      keepFocus(box, () => (done.value = box.checked));
                    }}
                  />
                  {wordName(title)}
                </label>
                <button
                  type='button'
                  aria={{
                    ariaLabel: () =>
                      say('Remove {title}', { title: sayName(title) }),
                  }}
                  onClick={(event) =>
                    keepFocus(event.currentTarget, () => {
                      todos.value = todos.value.filter(
                        (todo) => todo.id !== id
                      );
                    })
                  }
                >
                  {t('Remove')}
                </button>
              </li>
            );
          }}
        </For>
      </ul>
      <Show when={() => visible.value.length === 0}>
        <p className={css.status}>{t('Nothing here.')}</p>
      </Show>
      <p className={css.status}>
        {() => say('{count} left', { count: remaining.value })}
      </p>
      {filters.map((name) => (
        <button
          type='button'
          aria={{ ariaPressed: () => filter.value === name }}
          onClick={() => (filter.value = name)}
        >
          {t(name)}
        </button>
      ))}
    </div>
  );
};
