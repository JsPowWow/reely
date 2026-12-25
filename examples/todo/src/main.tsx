import { computed, For, mount, Show, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

interface Todo {
  id: number;
  title: string;
  done: Signal<boolean>;
}

type Filter = 'all' | 'active' | 'done';

const filters: readonly Filter[] = ['all', 'active', 'done'];

let lastId = 0;
const createTodo = (title: string): Todo => ({ id: ++lastId, title, done: signal(false) });

const TodoApp = (): Node => {
  const todos = signal<readonly Todo[]>([createTodo('Buy tyres'), createTodo('Check the fuel')]);
  const filter = signal<Filter>('all');
  const draft = signal('');

  // `done` is read only when a filter needs it, so in "all" a tick leaves the list alone
  const visible = computed(() =>
    todos.value.filter((todo) => filter.value === 'all' || todo.done.value === (filter.value === 'done'))
  );
  const remaining = computed(() => todos.value.filter((todo) => !todo.done.value).length);

  const add = (event: Event): void => {
    event.preventDefault();
    const title = draft.value.trim();
    if (title === '') return;
    todos.value = [...todos.value, createTodo(title)];
    draft.value = '';
  };

  const remove = (id: number): void => {
    todos.value = todos.value.filter((todo) => todo.id !== id);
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
                    onChange={(event) => (done.value = event.currentTarget.checked)}
                  />{' '}
                  {title}
                </label>
                <button type='button' aria={{ ariaLabel: `Remove ${title}` }} onClick={() => remove(id)}>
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
