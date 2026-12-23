import { input, option, signal, textarea } from '../index';

describe('createElement: default state', () => {
  it.each([
    ['JSX `<input>`', () => <input defaultValue="x" />],
    ['`input()`', () => input({ defaultValue: 'x' })],
    ['JSX `<textarea>`', () => <textarea defaultValue="x" />],
    ['`textarea()`', () => textarea({ defaultValue: 'x' })],
  ])('fills the field with its `defaultValue`: %s', (_name, create) => {
    const field = create() as HTMLInputElement | HTMLTextAreaElement;

    expect([field.value, field.defaultValue, field.getAttribute('defaultvalue')]).toEqual(['x', 'x', null]);
  });

  it.each([
    ['JSX', () => <input type="checkbox" defaultChecked />],
    ['`input()`', () => input({ type: 'checkbox', defaultChecked: true })],
  ])('checks a checkbox with `defaultChecked`: %s', (_name, create) => {
    const box = create() as HTMLInputElement;

    expect([box.checked, box.defaultChecked]).toEqual([true, true]);
  });

  it.each([
    ['JSX', () => <option defaultSelected />],
    ['`option()`', () => option({ defaultSelected: true })],
  ])('selects an option with `defaultSelected`: %s', (_name, create) => {
    const item = create() as HTMLOptionElement;

    expect([item.selected, item.defaultSelected]).toEqual([true, true]);
  });

  it('follows a bound default, and clears it for `null`', () => {
    const draft = signal<string | null>('lap 1');
    const done = signal<boolean | null>(true);
    const field = input({ defaultValue: draft });
    const box = input({ type: 'checkbox', defaultChecked: done });

    draft.value = 'lap 2';
    expect([field.value, field.defaultValue]).toEqual(['lap 2', 'lap 2']);

    draft.value = null;
    done.value = null;

    expect([field.value, field.defaultValue, box.checked, box.defaultChecked]).toEqual(['', '', false, false]);
  });

  it('keeps `value` over `defaultValue`, in either order', () => {
    const first = input({ value: 'now', defaultValue: 'initial' });
    const last = input({ defaultValue: 'initial', value: 'now' });

    expect([first.value, first.defaultValue]).toEqual(['now', 'initial']);
    expect([last.value, last.defaultValue]).toEqual(['now', 'initial']);
  });
});
