import { subscriberCount } from '@reely/signals/testing';

import { For, Keyed, mount, Show, signal } from '../index';
import { defineRoutes, memoryHistory, Router } from '../router';


// what README "Errors" says
describe('errors in a view', () => {
  const failAt = <T,>(value: T, bad: T): T => {
    if (value === bad) {
      throw new Error(`no ${String(value)}`);
    }
    return value;
  };

  it('throws the error of a binding at the write, and keeps the old text and the binding', () => {
    const lap = signal(1);
    const host = document.createElement('div');
    mount(host, () => (
      <>
        <b>{() => failAt(lap.value, 2)}</b>
        <i>{lap}</i>
      </>
    ));

    expect(() => (lap.value = 2)).toThrow('no 2');
    expect(host.textContent).toBe('12');
    lap.value = 3;
    expect(host.textContent).toBe('33');
  });

  it('mounts nothing and subscribes nothing when the view throws while it is built', () => {
    const lap = signal(1);
    const host = document.createElement('div');

    expect(() =>
      mount(host, () => (
        <>
          <b>{lap}</b>
          <i>{() => failAt(lap.value, 1)}</i>
        </>
      ))
    ).toThrow('no 1');

    expect(host.childNodes).toHaveLength(0);
    expect(subscriberCount(lap)).toBe(0);
  });

  it('leaves the place of a `Show` branch that threw empty, until the truthiness changes again', () => {
    const lap = signal(0);
    const host = document.createElement('div');
    mount(host, () => (
      <Show when={lap} fallback={() => 'grid'}>
        {() => <b>{failAt(lap.peek(), 1)}</b>}
      </Show>
    ));

    expect(() => (lap.value = 1)).toThrow('no 1');
    expect(host.textContent).toBe('');
    lap.value = 2; // still truthy: no new branch
    expect(host.textContent).toBe('');
    lap.value = 0;
    expect(host.textContent).toBe('grid');
    lap.value = 3;
    expect(host.textContent).toBe('3');
  });

  it('leaves the place of a `Keyed` branch that threw empty, until the next value', () => {
    const lap = signal(1);
    const host = document.createElement('div');
    mount(host, () => <Keyed value={lap}>{(value) => <b>{failAt(value, 2)}</b>}</Keyed>);

    expect(() => (lap.value = 2)).toThrow('no 2');
    expect(host.textContent).toBe('');
    lap.value = 3;
    expect(host.textContent).toBe('3');
  });

  it('keeps the rows of a `For` whose new row threw', () => {
    const laps = signal([1]);
    const host = document.createElement('ol');
    mount(host, () => (
      <For each={laps} by={(lap) => lap}>
        {(lap) => <li>{failAt(lap(), 2)}</li>}
      </For>
    ));

    expect(() => (laps.value = [1, 2])).toThrow('no 2');
    expect(host.textContent).toBe('1');
    laps.value = [1, 3];
    expect(host.textContent).toBe('13');
  });

  it('gives the `catch` of `Router` a page that fails to render, not an error of a later update', async () => {
    const lap = signal(1);
    const history = memoryHistory('/');
    const host = document.createElement('div');
    const routes = defineRoutes({
      '/': () => () => <b>{() => failAt(lap.value, 2)}</b>,
      '/pit': () => () => <b>{failAt('pit', 'pit')}</b>,
    });
    const dispose = mount(host, () => (
      <Router routes={routes} history={history} catch={(error) => <p>{error.message}</p>} />
    ));
    await vi.waitFor(() => expect(host.textContent).toBe('1'));

    expect(() => (lap.value = 2)).toThrow('no 2');
    expect(host.textContent).toBe('1');
    history.navigate('/pit');
    await vi.waitFor(() => expect(host.textContent).toBe('no pit'));
    dispose();
  });
});
