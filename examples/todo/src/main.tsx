import { computed, effect, For, mount, Show, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

interface Todo {
  id: number;
  title: string;
  done: Signal<boolean>;
}

// what is stored: the same task without its signal
interface SavedTodo {
  id: number;
  title: string;
  done: boolean;
}

type Filter = 'all' | 'active' | 'done';

const filters: readonly Filter[] = ['all', 'active', 'done'];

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
  return tasks.map(({ id, title, done }) => ({ id, title, done: signal(done) }));
};

// saves at once, then after every change and tick
const keepSaved = (todos: Signal<readonly Todo[]>): void => {
  effect(() => {
    const tasks: readonly SavedTodo[] = todos.value.map(({ id, title, done }) => ({ id, title, done: done.value }));
    localStorage.setItem(key, JSON.stringify(tasks));
  });
};

const TodoApp = (): Node => {
  const todos = signal(load());
  let lastId = Math.max(0, ...todos.peek().map((todo) => todo.id));
  const filter = signal<Filter>('all');
  const draft = signal('');
  let field: HTMLInputElement | undefined;

  // `done` is read only when a filter needs it, so in "all" a tick leaves the list alone
  const visible = computed(() =>
    todos.value.filter((todo) => filter.value === 'all' || todo.done.value === (filter.value === 'done'))
  );
  const remaining = computed(() => todos.value.filter((todo) => !todo.done.value).length);

  keepSaved(todos);

  const add = (event: Event): void => {
    event.preventDefault();
    const title = draft.value.trim();
    if (title === '') return;
    todos.value = [...todos.value, { id: ++lastId, title, done: signal(false) }];
    draft.value = '';
  };

  // a change can take the row of `control` off the list, and the focus with it:
  // hand it to the same control of the next row, the one before, or the field
  const keepFocus = (control: Element, change: () => void): void => {
    const row = control.closest('li');
    const near = row?.nextElementSibling ?? row?.previousElementSibling;
    change();
    if (row?.parentNode === null) {
      (near?.querySelector<HTMLElement>(control.localName) ?? field)?.focus();
    }
  };

  return (
    <main>
      <h1>Todo list</h1>
      <form onSubmit={add}>
        <input
          aria={{ ariaLabel: 'New todo' }}
          placeholder='What needs doing?'
          value={draft}
          onInput={(event) => (draft.value = event.currentTarget.value)}
          elementRef={(element) => (field = element)}
        />
        <button>Add</button>
      </form>
      <ul>
        <For each={visible} by={(todo) => todo.id}>
          {(item) => {
            const { id, title, done } = item();
            return (
              <li>
                <label className={() => (done.value ? 'done' : '')}>
                  <input
                    type='checkbox'
                    checked={done}
                    onChange={(event) => {
                      const box = event.currentTarget;
                      keepFocus(box, () => (done.value = box.checked));
                    }}
                  />{' '}
                  {title}
                </label>
                <button
                  type='button'
                  aria={{ ariaLabel: `Remove ${title}` }}
                  onClick={(event) =>
                    keepFocus(event.currentTarget, () => {
                      todos.value = todos.value.filter((todo) => todo.id !== id);
                    })
                  }
                >
                  Remove
                </button>
              </li>
            );
          }}
        </For>
      </ul>
      <Show when={() => visible.value.length === 0}>
        <p>Nothing here.</p>
      </Show>
      <p>{remaining} left</p>
      {filters.map((name) => (
        <button type='button' aria={{ ariaPressed: () => filter.value === name }} onClick={() => (filter.value = name)}>
          {name}
        </button>
      ))}
    </main>
  );
};

mount(document.body, () => <TodoApp />);
