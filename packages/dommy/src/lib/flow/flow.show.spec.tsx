import { subscriberCount } from '@reely/signals/testing';

import { effect, For, mount, Show, signal } from '../../index';

describe('Show', () => {
  it('gives the children the truthy value of `when`, kept current while the branch is shown', () => {
    interface Try {
      attempt: string;
    }
    const waiting = signal<Try | null>(null);
    const renders = vi.fn();
    const panel = document.createElement('section');
    mount(panel, () => (
      <Show when={waiting}>
        {(current) => {
          renders();
          return <p>{() => current().attempt}</p>;
        }}
      </Show>
    ));

    waiting.value = { attempt: 'lap 3' };
    const first = panel.textContent;
    waiting.value = { attempt: 'lap 4' };

    expect(first).toBe('lap 3');
    expect(panel.textContent).toBe('lap 4');
    expect(renders).toHaveBeenCalledOnce();
  });

  it('types the value children get as `when` without its falsy members', () => {
    interface Try {
      attempt: string;
    }
    const waiting = signal<Try | null>(null);
    const place = signal<'' | 'pole' | 'podium'>('');
    const finished = signal(false);

    const views = [
      <Show when={waiting}>{(current) => expectTypeOf(current).returns.toEqualTypeOf<Try>()}</Show>,
      <Show when={() => waiting.value?.attempt}>
        {(current) => expectTypeOf(current).returns.toEqualTypeOf<string>()}
      </Show>,
      <Show when={place}>{(current) => expectTypeOf(current).returns.toEqualTypeOf<'pole' | 'podium'>()}</Show>,
      <Show when={finished}>{(current) => expectTypeOf(current).returns.toEqualTypeOf<true>()}</Show>,
    ];

    expect(views).toHaveLength(4);
  });

  it('gives a read after the branch is hidden the last truthy value, never a falsy one', () => {
    const winner = signal<string | null>('Ada');
    let readWinner = (): string => '';
    mount(document.createElement('section'), () => (
      <Show when={winner}>
        {(current) => {
          readWinner = current;
          return <p>Winner</p>;
        }}
      </Show>
    ));

    winner.value = null;

    expect(readWinner()).toBe('Ada');
  });

  it('renders the children while `when` is truthy and the fallback otherwise', () => {
    const finished = signal(false);
    const panel = document.createElement('section');
    mount(panel, () => (
      <Show when={finished} fallback={() => <p>Racing</p>}>
        {() => <p>Finished</p>}
      </Show>
    ));
    const racing = panel.textContent;

    finished.value = true;

    expect(racing).toBe('Racing');
    expect(panel.textContent).toBe('Finished');
  });

  it('renders nothing without a fallback while `when` is falsy', () => {
    const winner = signal<string | null>(null);
    const panel = document.createElement('section');
    mount(panel, () => <Show when={winner}>{() => <p>Winner</p>}</Show>);

    expect(panel.querySelectorAll('p')).toHaveLength(0);
  });

  it('hears `when` written by its own branch while it renders, and every write after', () => {
    const open = signal(false);
    let firstRender = true;
    const panel = document.createElement('section');
    mount(panel, () => (
      <Show when={open}>
        {() => {
          if (firstRender) {
            firstRender = false;
            open.value = false;
          }
          return <p>shown</p>;
        }}
      </Show>
    ));

    open.value = true;
    const closedByBranch = panel.textContent;
    open.value = true;
    const openedAgain = panel.textContent;
    open.value = false;

    expect([closedByBranch, openedAgain, panel.textContent]).toEqual(['', 'shown', '']);
  });

  it('keeps the shown branch while `when` stays truthy', () => {
    const lap = signal(1);
    const renders = vi.fn(() => <p>{lap}</p>);
    const panel = document.createElement('section');
    mount(panel, () => <Show when={lap}>{renders}</Show>);
    const first = panel.querySelector('p');

    lap.value = 2;

    expect(renders).toHaveBeenCalledOnce();
    expect(panel.querySelector('p')).toBe(first);
    expect(panel.textContent).toBe('2');
  });

  it('releases the bindings of a hidden branch, and of the shown one when disposed', () => {
    const shown = signal(true);
    const lap = signal(1);
    const panel = document.createElement('section');
    const dispose = mount(panel, () => (
      <Show when={shown} fallback={() => <p>{lap}</p>}>
        {() => <p>{lap}</p>}
      </Show>
    ));

    shown.value = false;
    const afterSwitch = subscriberCount(lap);
    dispose();

    expect(afterSwitch).toBe(1);
    expect(subscriberCount(lap)).toBe(0);
    expect(subscriberCount(shown)).toBe(0);
  });

  it('releases what a branch created when its render throws', () => {
    const shown = signal(false);
    const lap = signal(1);
    mount(document.createElement('div'), () => (
      <Show when={shown}>
        {() => {
          effect(() => lap.value);
          throw new Error('broken branch');
        }}
      </Show>
    ));

    expect(() => (shown.value = true)).toThrow('broken branch');
    expect(subscriberCount(lap)).toBe(0);
  });

  it('does not subscribe the condition to what a branch reads while it is built', () => {
    const shown = signal(true);
    const lap = signal(1);
    const renders = vi.fn(() => <p>Lap {String(lap.value)}</p>);
    mount(document.createElement('div'), () => (
      <Show when={shown} fallback={renders}>
        {() => <p>Finished</p>}
      </Show>
    ));
    shown.value = false;

    lap.value = 2;

    expect(renders).toHaveBeenCalledOnce();
    expect(subscriberCount(lap)).toBe(0);
  });

  it('shows a plain child while `when` is truthy, and the same node again after hiding it', () => {
    const open = signal(false);
    const details = <p>Details</p>;
    const panel = document.createElement('section');
    mount(panel, () => <Show when={open}>{details}</Show>);
    const closed = panel.textContent;

    open.value = true;
    const first = panel.querySelector('p');
    open.value = false;
    const closedAgain = panel.textContent;
    open.value = true;

    expect([closed, closedAgain]).toEqual(['', '']);
    expect(first).toBe(details);
    expect(panel.querySelector('p')).toBe(details);
  });

  it('keeps several plain children and a plain fallback, in order', () => {
    const open = signal(true);
    const panel = document.createElement('section');
    mount(panel, () => (
      <Show
        when={open}
        fallback={
          <>
            <i>Closed</i>, come back
          </>
        }
      >
        <b>Open</b> until <b>six</b>
      </Show>
    ));
    const opened = panel.textContent;
    const nodes = [...panel.querySelectorAll('b')];

    open.value = false;
    const closed = panel.textContent;
    open.value = true;

    expect([opened, closed, panel.textContent]).toEqual(['Open until six', 'Closed, come back', 'Open until six']);
    expect([...panel.querySelectorAll('b')]).toEqual(nodes);
  });

  it('keeps the bindings of a plain child subscribed while hidden, and releases them when disposed', () => {
    const open = signal(true);
    const lap = signal(1);
    const best = signal(9);
    const panel = document.createElement('section');
    const dispose = mount(panel, () => (
      <Show when={open} fallback={<p>{best}</p>}>
        <p>{lap}</p>
      </Show>
    ));

    open.value = false;
    lap.value = 2;
    const subscribedWhileHidden = subscriberCount(lap);
    open.value = true;
    const shownAgain = panel.textContent;
    dispose();

    expect(subscribedWhileHidden).toBe(1);
    expect(shownAgain).toBe('2');
    expect([subscriberCount(lap), subscriberCount(best), subscriberCount(open)]).toEqual([0, 0, 0]);
  });

  it('lets the flows inside a hidden plain child follow their signals', () => {
    const open = signal(true);
    const racers = signal<readonly string[]>(['Bolt']);
    const finished = signal(false);
    const panel = document.createElement('ol');
    mount(panel, () => (
      <Show when={open}>
        <For each={racers} by={(racer) => racer}>
          {(racer) => <li>{racer}</li>}
        </For>
        <Show when={finished}>
          <li>Finish</li>
        </Show>
      </Show>
    ));

    open.value = false;
    racers.value = ['Flash', 'Bolt'];
    finished.value = true;
    const hidden = panel.textContent;
    open.value = true;

    expect(hidden).toBe('');
    expect(Array.from(panel.querySelectorAll('li'), (item) => item.textContent)).toEqual(['Flash', 'Bolt', 'Finish']);
  });

  it('reads a lone signal child as a branch function: its value, once per show', () => {
    const open = signal(true);
    const lap = signal(1);
    const panel = document.createElement('section');
    mount(panel, () => <Show when={open}>{lap}</Show>);

    lap.value = 2;
    const stillShown = panel.textContent;
    open.value = false;
    open.value = true;

    expect([stillShown, panel.textContent]).toEqual(['1', '2']);
  });
});
