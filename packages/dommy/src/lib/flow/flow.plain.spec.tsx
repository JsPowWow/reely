import { scopedLogger } from '@reely/logger';
import { subscriberCount } from '@reely/signals/testing';

import { defineDommyConfig, effect, For, Keyed, mount, Show, signal } from '../../index';

// a caller without the types, as in plain JavaScript
const untyped = (value: unknown): never => value as never;

describe('a plain value from a caller without the types', () => {
  const warn = vi.fn();

  beforeEach(() => {
    defineDommyConfig({ useLogger: true, logger: { ...scopedLogger(), warn } });
  });

  afterEach(() => {
    defineDommyConfig({ useLogger: false });
    warn.mockClear();
  });

  it('renders once in `Show`, `For` and `Keyed`, and is released when disposed', () => {
    const lap = signal(1);
    const panel = document.createElement('section');
    const dispose = mount(panel, () => (
      <>
        <Show when={untyped(true)}>
          <p>{lap}</p>
        </Show>
        <Show when={untyped(0)} fallback={() => <i>none</i>}>
          never
        </Show>
        <Show when={untyped('Ada')}>{(name) => <b>{name}</b>}</Show>
        <For each={untyped(['Bolt', 'Flash'])} by={(racer: string) => racer}>
          {(racer, index) => (
            <s>
              {index}
              {racer}
            </s>
          )}
        </For>
        <Keyed value={untyped('Max')}>{(name: string) => name}</Keyed>
      </>
    ));
    const shown = panel.textContent;
    dispose();

    expect(shown).toBe('1noneAda0Bolt1FlashMax');
    expect(subscriberCount(lap)).toBe(0);
  });

  it.each([
    ['Show', 'when', () => <Show when={untyped(false)}>never</Show>],
    [
      'For',
      'each',
      () => (
        <For each={untyped([1])} by={(lap: number) => lap}>
          {(lap) => lap}
        </For>
      ),
    ],
    ['Keyed', 'value', () => <Keyed value={untyped(1)}>{(lap: number) => lap}</Keyed>],
  ])('is warned about by `%s`, naming the fix', (component, prop, view) => {
    mount(document.createElement('div'), view);

    expect(warn).toHaveBeenCalledOnce();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`${component}: \`${prop}\``));
    expect(warn).toHaveBeenCalledWith(expect.stringContaining(`${prop}={() => …}`));
  });

  it('does not subscribe the effect around it to what the branch reads', () => {
    const lap = signal(1);
    const runs = vi.fn();
    const dispose = effect(() => {
      runs();
      <Show when={untyped(true)}>{() => <p>{String(lap.value)}</p>}</Show>;
    });

    lap.value = 2;
    dispose();

    expect(runs).toHaveBeenCalledOnce();
  });
});
