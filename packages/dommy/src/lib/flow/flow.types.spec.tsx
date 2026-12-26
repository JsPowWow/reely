import { describe, expect, expectTypeOf, it } from 'vitest';

import { signal } from '@reely/signals';

import { For } from './flow.for';
import { Keyed } from './flow.keyed';
import { Show } from './flow.show';

import type { ForProps } from './flow.for';

interface Todo {
  id: number;
  title: string;
}

// The misuses below are never called: they only have to fail, or pass, the type check.
describe('flow types', () => {
  it('`For` reports an array in `each` once, the rows still typed by its items', () => {
    const todos = signal<Todo[]>([]);
    const misuse = (): Node => (
      <For
        // @ts-expect-error the signal or a getter goes in, not the array read from it
        each={todos.value}
        by={(todo) => todo.id}
      >
        {(todo) => todo().title}
      </For>
    );

    expect(misuse).toBeTypeOf('function');
  });

  it('`For` names the fix in the type an array is checked against', () => {
    type ArrayMember = Extract<Parameters<typeof For<Todo>>[0]['each'], readonly Todo[]>;

    expectTypeOf<ArrayMember>().not.toBeNever();
    expectTypeOf<ArrayMember>().toHaveProperty('forReadsItsListReactively');
  });

  it('`For` rejects a signal of anything but a list', () => {
    const total = signal(3);
    const misuse = (): Node => (
      <For
        // @ts-expect-error a number is not a list
        each={total}
        by={String}
      >
        {() => null}
      </For>
    );

    expect(misuse).toBeTypeOf('function');
  });

  it('`For` rejects rows that take more than the item and the index', () => {
    const todos = signal<Todo[]>([]);
    const misuse = (): Node => (
      <For each={todos} by={(todo) => todo.id}>
        {/* @ts-expect-error there is no third argument */}
        {(_item: unknown, _index: unknown, _list: unknown) => null}
      </For>
    );

    expect(misuse).toBeTypeOf('function');
  });

  it('`For` takes `ForProps`, spread into the tag or passed whole', () => {
    const tagged = <T,>(props: ForProps<T>): Node => <For {...props} />;
    const called: <T>(props: ForProps<T>) => DocumentFragment = For;

    expect([tagged, called]).toHaveLength(2);
  });

  it('`Show` rejects a plain value in `when`, which would never change', () => {
    const count = signal(0);
    const misuse = (): Node => (
      // @ts-expect-error a signal or a getter goes in, not the value read from it
      <Show when={count.value > 0}>some</Show>
    );

    expect(misuse).toBeTypeOf('function');
  });

  it('`Keyed` rejects a plain value in `value`, which would never change', () => {
    const name = signal('Ada');
    const misuse = (): Node => (
      // @ts-expect-error a signal or a getter goes in, not the value read from it
      <Keyed value={name.value}>{(current) => current}</Keyed>
    );

    expect(misuse).toBeTypeOf('function');
  });

  it('`Show` and `Keyed` name the fix in the type a plain value is checked against', () => {
    type When = Extract<Parameters<typeof Show<string>>[0]['when'], string>;
    type Value = Extract<Parameters<typeof Keyed<string>>[0]['value'], string>;

    expectTypeOf<When>().toHaveProperty('readsItReactively');
    expectTypeOf<Value>().toHaveProperty('readsItReactively');
  });
});
