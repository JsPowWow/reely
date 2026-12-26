import { subscriberCount } from '@reely/signals/testing';

import { Await, effect, For, mount, onCleanup, signal } from '../../index';

import type { AwaitProps } from '../../index';

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason: unknown) => void;
}

const deferred = <T,>(): Deferred<T> => {
  let resolve: (value: T) => void = () => undefined;
  let reject: (reason: unknown) => void = () => undefined;
  const promise = new Promise<T>((onResolve, onReject) => {
    resolve = onResolve;
    reject = onReject;
  });
  return { promise, resolve, reject };
};

const settle = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

/** Collects the rejections nobody handled while `run` goes on, instead of failing the run. */
const collectUnhandled = async (run: () => Promise<void>): Promise<unknown[]> => {
  const reasons: unknown[] = [];
  const listeners = process.listeners('unhandledRejection');
  const collect = (reason: unknown): void => {
    reasons.push(reason);
  };
  process.removeAllListeners('unhandledRejection');
  process.on('unhandledRejection', collect);
  try {
    await run();
    await settle();
  } finally {
    process.off('unhandledRejection', collect);
    listeners.forEach((listener) => process.on('unhandledRejection', listener));
  }
  return reasons;
};

describe('Await', () => {
  it('shows the fallback while the promise is pending, then the result', async () => {
    const final = deferred<string>();
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await catch={(error) => error.message} promise={final.promise} fallback={() => <p>Loading the final</p>}>
        {(winner) => <p>Winner: {winner}</p>}
      </Await>
    ));
    const pending = panel.textContent;

    final.resolve('Car 7');
    await settle();

    expect(pending).toBe('Loading the final');
    expect(panel.textContent).toBe('Winner: Car 7');
  });

  it('takes a plain fallback, as `Show` does, and shows the same node on every reload', async () => {
    const lap = signal(1);
    const loads = [deferred<string>(), deferred<string>()];
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await
        catch={(error) => error.message}
        promise={() => loads[lap.value - 1]?.promise ?? loads[0].promise}
        fallback={<p>Loading</p>}
      >
        {(winner) => <p>{winner}</p>}
      </Await>
    ));
    const first = panel.querySelector('p');
    loads[0].resolve('Car 7');
    await settle();
    lap.value = 2;
    const again = panel.querySelector('p');

    expect([first?.textContent, again]).toEqual(['Loading', first]);
  });

  it('takes a string as the fallback', () => {
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await catch={(error) => error.message} promise={new Promise<number>(() => undefined)} fallback='Loading…'>
        {(laps) => <p>{laps} laps</p>}
      </Await>
    ));

    expect(panel.textContent).toBe('Loading…');
  });

  it('renders nothing while pending without a fallback', async () => {
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await catch={(error) => error.message} promise={Promise.resolve(3)}>
        {(laps) => <p>{laps} laps</p>}
      </Await>
    ));
    const pending = panel.childNodes.length;

    await settle();

    // the two anchors only, then the result between them
    expect(pending).toBe(2);
    expect(panel.textContent).toBe('3 laps');
  });

  it('shows the catch branch with the reason as an Error when the promise rejects', async () => {
    const panel = document.createElement('section');
    mount(panel, () => (
      <div>
        <Await
          promise={Promise.reject(new TypeError('No timing data'))}
          catch={(error) => (
            <p>
              {error.name}: {error.message}
            </p>
          )}
        >
          {() => <p>Results</p>}
        </Await>
        <Await promise={Promise.reject('offline')} catch={(error) => <p>{error.message}</p>}>
          {() => <p>Results</p>}
        </Await>
      </div>
    ));

    await settle();

    expect(Array.from(panel.querySelectorAll('p'), (p) => p.textContent)).toEqual([
      'TypeError: No timing data',
      'offline',
    ]);
  });

  it('shows the catch branch when the promise getter throws before it returns a promise', async () => {
    const lap = signal(1);
    const load = (n: number): Promise<string> => {
      if (n > 1) {
        throw new RangeError(`No timing for lap ${n}`);
      }
      return Promise.resolve('Car 7');
    };
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await promise={() => load(lap.value)} catch={(error) => <p>{error.message}</p>}>
        {(leader) => <p>{leader}</p>}
      </Await>
    ));
    await settle();

    lap.value = 2;
    await settle();

    expect(panel.textContent).toBe('No timing for lap 2');
  });

  it('shows the catch branch when the result view throws, releasing what that view made', async () => {
    const panel = document.createElement('section');
    const lap = signal(1);
    const Lap = (): never => {
      effect(() => void lap.value);
      throw new TypeError('broken results');
    };

    const unhandled = await collectUnhandled(async () => {
      mount(panel, () => (
        <Await catch={(error) => <p>{error.message}</p>} promise={Promise.resolve('Car 7')}>
          {() => <Lap />}
        </Await>
      ));
      await settle();
    });

    expect(unhandled).toEqual([]);
    expect(panel.textContent).toBe('broken results');
    expect(subscriberCount(lap)).toBe(0);
  });

  it.each([
    ['after the result view', () => Promise.resolve('Car 7')],
    ['after a rejection', () => Promise.reject(new Error('offline'))],
  ])('reports a throw from the catch branch %s and leaves the slot empty', async (_case, load) => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    const failure = new Error('broken error view');
    const lap = signal(1);
    const dots = signal('.');
    const panel = document.createElement('section');
    const Broken = (): never => {
      effect(() => void lap.value);
      throw failure;
    };

    const unhandled = await collectUnhandled(async () => {
      mount(panel, () => (
        <Await catch={() => <Broken />} promise={load()} fallback={() => <p>Loading{dots}</p>}>
          {() => <Broken />}
        </Await>
      ));
      await settle();
    });
    vi.unstubAllGlobals();

    expect(unhandled).toEqual([]);
    expect(reportError.mock.calls).toEqual([[failure]]);
    expect(panel.textContent).toBe('');
    expect(subscriberCount(lap)).toBe(0);
    expect(subscriberCount(dots)).toBe(0);
  });

  it('reports a throw from a result view whose promise it replaced while building', async () => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    const failure = new Error('broken results');
    const promise = signal(Promise.resolve('Car 7'));
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await catch={(error) => error.message} promise={promise}>
        {(leader) => {
          if (leader === 'Car 7') {
            promise.value = Promise.resolve('Car 3');
            throw failure;
          }
          return leader;
        }}
      </Await>
    ));

    await settle();
    vi.unstubAllGlobals();

    expect(reportError.mock.calls).toEqual([[failure]]);
    expect(panel.textContent).toBe('Car 3');
  });

  it('shows the error as text when a caller leaves out the required catch branch', async () => {
    const panel = document.createElement('section');
    const props = { promise: Promise.reject(new RangeError('No lap 9')), children: () => 'Results' };

    // @ts-expect-error `catch` is required; a JavaScript caller can still leave it out
    mount(panel, () => Await(props));
    await settle();

    expect(panel.textContent).toBe('RangeError: No lap 9');
  });

  it('waits again when the promise getter reads a changed signal, and drops the result it replaced', async () => {
    const loads = new Map([1, 2].map((lap) => [lap, deferred<string>()]));
    const lap = signal(1);
    const load = vi.fn((n: number) => loads.get(n)?.promise ?? Promise.reject(new Error('no lap')));
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await
        catch={(error) => error.message}
        promise={() => load(lap.value)}
        fallback={() => <p>Loading lap {String(lap.value)}</p>}
      >
        {(leader) => <p>Leader: {leader}</p>}
      </Await>
    ));

    lap.value = 2;
    const reloading = panel.textContent;
    loads.get(2)?.resolve('Car 3');
    await settle();
    loads.get(1)?.resolve('Car 7');
    await settle();

    expect(load.mock.calls).toEqual([[1], [2]]);
    expect(reloading).toBe('Loading lap 2');
    expect(panel.textContent).toBe('Leader: Car 3');
  });

  it('keeps the shown result while a reload is pending, with `reload` set to keep', async () => {
    const loads = new Map([1, 2].map((lap) => [lap, deferred<string>()]));
    const lap = signal(1);
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await
        catch={(error) => error.message}
        promise={() => loads.get(lap.value)?.promise ?? Promise.reject(new Error('no lap'))}
        fallback='Loading'
        reload='keep'
      >
        {(leader) => <p>Leader: {leader}</p>}
      </Await>
    ));
    const first = panel.textContent;
    loads.get(1)?.resolve('Car 7');
    await settle();
    const shown = panel.querySelector('p');

    lap.value = 2;
    const reloading = panel.textContent;
    const kept = panel.querySelector('p') === shown;
    loads.get(2)?.resolve('Car 3');
    await settle();

    expect(first).toBe('Loading');
    expect(reloading).toBe('Leader: Car 7');
    expect(kept).toBe(true);
    expect(panel.textContent).toBe('Leader: Car 3');
  });

  it('keeps a shown error while a reload is pending, with `reload` set to keep', async () => {
    const promise = signal<Promise<string>>(Promise.reject(new Error('timed out')));
    const next = deferred<string>();
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await promise={promise} catch={(error) => <p>{error.message}</p>} fallback='Loading' reload='keep'>
        {(leader) => <p>{leader}</p>}
      </Await>
    ));
    await settle();

    promise.value = next.promise;
    const reloading = panel.textContent;
    next.resolve('Car 3');
    await settle();

    expect(reloading).toBe('timed out');
    expect(panel.textContent).toBe('Car 3');
  });

  it('ignores a rejection of a promise it replaced', async () => {
    const first = deferred<string>();
    const promise = signal<Promise<string>>(first.promise);
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await promise={promise} catch={(error) => <p>{error.message}</p>}>
        {(leader) => <p>{leader}</p>}
      </Await>
    ));

    promise.value = Promise.resolve('Car 3');
    first.reject(new Error('stale'));
    await settle();

    expect(panel.textContent).toBe('Car 3');
  });

  it('updates a shown result through its own bindings, without waiting again', async () => {
    const gap = signal(0.4);
    const load = vi.fn(() => Promise.resolve('Car 7'));
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await catch={(error) => error.message} promise={load}>
        {(leader) => (
          <p>
            {leader} leads by {() => gap.value.toFixed(1)} s
          </p>
        )}
      </Await>
    ));
    await settle();
    const result = panel.querySelector('p');

    gap.value = 1.2;

    expect(load).toHaveBeenCalledOnce();
    expect(panel.querySelector('p')).toBe(result);
    expect(panel.textContent).toBe('Car 7 leads by 1.2 s');
  });

  it('renders nothing and keeps no subscriptions when disposed while pending', async () => {
    const final = deferred<string>();
    const lap = signal(1);
    const tick = signal(0);
    const panel = document.createElement('section');
    const dispose = mount(panel, () => (
      <Await catch={(error) => error.message} promise={() => (lap.value, final.promise)} fallback={() => <p>{tick}</p>}>
        {(winner) => <p>{winner}</p>}
      </Await>
    ));
    const whilePending = subscriberCount(tick);

    dispose();
    final.resolve('Car 7');
    await settle();

    expect(whilePending).toBe(1);
    expect(panel.querySelectorAll('p')).toHaveLength(0);
    expect(subscriberCount(tick)).toBe(0);
    expect(subscriberCount(lap)).toBe(0);
  });

  it('releases the fallback bindings once the result is shown', async () => {
    const dots = signal('.');
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await catch={(error) => error.message} promise={Promise.resolve('Car 7')} fallback={() => <p>Loading{dots}</p>}>
        {(winner) => <p>{winner}</p>}
      </Await>
    ));
    const whilePending = subscriberCount(dots);

    await settle();

    expect(whilePending).toBe(1);
    expect(subscriberCount(dots)).toBe(0);
  });

  it('does not subscribe the promise getter to what the fallback reads while it is built', () => {
    const stop = signal(1);
    const lap = signal(1);
    const load = vi.fn(() => (stop.value, deferred<string>().promise));
    mount(document.createElement('div'), () => (
      <Await
        catch={(error) => error.message}
        promise={load}
        fallback={() => <p>In the pits on lap {String(lap.value)}</p>}
      >
        {(time) => <p>{time}</p>}
      </Await>
    ));
    stop.value = 2;

    lap.value = 2;

    expect(load).toHaveBeenCalledTimes(2);
    expect(subscriberCount(lap)).toBe(0);
  });

  it('keeps each row of a list waiting on its own promise', async () => {
    const cars = signal(['7', '3']);
    const times = new Map([
      ['7', deferred<number>()],
      ['3', deferred<number>()],
    ]);
    const panel = document.createElement('ol');
    mount(panel, () => (
      <For each={cars} by={(car) => car}>
        {(car) => (
          <li>
            Car {car}:{' '}
            <Await
              catch={(error) => error.message}
              promise={times.get(car())?.promise ?? Promise.resolve(0)}
              fallback={() => 'timing'}
            >
              {(seconds) => `${seconds} s`}
            </Await>
          </li>
        )}
      </For>
    ));

    times.get('3')?.resolve(81.2);
    await settle();
    const [seven, three] = Array.from(panel.querySelectorAll('li'), (row) => row.textContent);

    expect([seven, three]).toEqual(['Car 7: timing', 'Car 3: 81.2 s']);
  });

  it('types the value the children receive from the promise', async () => {
    const panel = document.createElement('section');
    mount(panel, () => (
      <Await catch={(error) => error.message} promise={Promise.resolve({ laps: 5 })}>
        {(race) => {
          expectTypeOf(race).toEqualTypeOf<{ laps: number }>();
          return race.laps;
        }}
      </Await>
    ));

    await settle();

    expect(panel.textContent).toBe('5');
    expectTypeOf<{
      promise: Promise<string>;
      children: (laps: number) => number;
      catch: () => null;
    }>().not.toMatchTypeOf<AwaitProps<number>>();
    expectTypeOf<{ promise: Promise<number>; children: (laps: number) => number }>().not.toMatchTypeOf<
      AwaitProps<number>
    >();
  });

  it('keeps its view when a rerun of the getter gives the same promise', async () => {
    const lap = signal(1);
    const winner = Promise.resolve('Car 7');
    const panel = document.createElement('section');
    const fallback = vi.fn(() => 'Loading');
    mount(panel, () => (
      <Await
        promise={() => (lap.value > 0 ? winner : new Promise<string>(() => undefined))}
        fallback={fallback}
        catch={() => null}
      >
        {(name) => name}
      </Await>
    ));
    await settle();

    lap.value = 2;

    expect(panel.textContent).toBe('Car 7');
    expect(fallback).toHaveBeenCalledOnce();
  });

  it('aborts the request a reload or disposal replaces, from `onCleanup` in the getter', () => {
    const query = signal('v');
    const signals: AbortSignal[] = [];
    const load = (): Promise<string> => {
      const controller = new AbortController();
      onCleanup(() => controller.abort());
      query.value;
      signals.push(controller.signal);
      return new Promise(() => undefined);
    };
    const dispose = mount(document.createElement('div'), () => (
      <Await promise={load} catch={(error) => error.message}>
        {(found) => found}
      </Await>
    ));
    const aborted = (): boolean[] => signals.map((request) => request.aborted);

    query.value = 've';
    query.value = 'vet';
    expect(aborted()).toEqual([true, true, false]);
    dispose();
    expect(aborted()).toEqual([true, true, true]);
  });

  it('shows the result of a plain value that is no promise, as a getter returning one does', async () => {
    const panel = document.createElement('section');
    // a caller without the types
    const notAPromise: unknown = 'Ada';
    mount(panel, () => (
      <Await promise={notAPromise as Promise<string>} catch={(error) => error.message}>
        {(name) => name}
      </Await>
    ));

    await settle();

    expect(panel.textContent).toBe('Ada');
  });
});
