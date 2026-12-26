// What reely's signals guarantee beyond the tests ported from Preact: the contract any core under them keeps.
import { noop } from '@reely/utils';

import { onCleanup, withOwner } from './owner';
import { subscriberCount } from './reelx.core';
import { batch, computed, effect, signal, subscribe, untracked } from './signal';

import type { Signal } from './signal';

describe('the signal contract', () => {
  it('subscribes an effect that turns a signal into a string, a number or JSON, as Preact does', () => {
    const laps = signal(5);
    const total = computed(() => laps.value * 2);
    const seen: string[] = [];
    effect(() => void seen.push(`${laps}/${+total}/${JSON.stringify({ laps })}`));

    laps.value = 6;

    expect(seen).toEqual(['5/10/{"laps":5}', '6/12/{"laps":6}']);
  });

  it('runs the effects of a signal in the order they were created', () => {
    const lap = signal(0);
    const order: string[] = [];
    effect(() => void order.push(`a${lap.value}`));
    effect(() => void order.push(`b${lap.value}`));
    effect(() => void order.push(`c${lap.value}`));

    lap.value = 1;

    expect(order).toStrictEqual(['a0', 'b0', 'c0', 'a1', 'b1', 'c1']);
  });

  it('runs what an effect writes before the outer write returns', () => {
    const lap = signal(0);
    const best = signal(0);
    const seen: number[] = [];
    effect(() => {
      if (lap.value > best.peek()) {
        best.value = lap.value;
      }
    });
    effect(() => void seen.push(best.value));

    lap.value = 3;

    expect(seen).toStrictEqual([0, 3]);
  });

  it('never shows an effect a signal and its computed out of step', () => {
    const lap = signal(1);
    const double = computed(() => lap.value * 2);
    const pairs: string[] = [];
    effect(() => void pairs.push(`${lap.value}:${double.value}`));

    lap.value = 2;
    lap.value = 3;

    expect(pairs).toStrictEqual(['1:2', '2:4', '3:6']);
  });

  it('runs an effect once for a batch that writes several of its signals from inside another effect', () => {
    const trigger = signal(0);
    const a = signal(0);
    const b = signal(0);
    const sums: number[] = [];
    effect(() => {
      const next = trigger.value;
      batch(() => {
        a.value = next;
        b.value = next;
      });
    });
    effect(() => void sums.push(a.value + b.value));

    trigger.value = 5;

    expect(sums).toStrictEqual([0, 10]);
  });

  it('throws the error of a batch callback and reports one its flush throws after it', () => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    onTestFinished(() => void vi.unstubAllGlobals());
    const lap = signal(0);
    effect(() => {
      if (lap.value > 0) {
        throw new Error('board broke');
      }
    });

    expect(() =>
      batch(() => {
        lap.value = 1;
        throw new Error('race stopped');
      })
    ).toThrow('race stopped');

    expect(reportError).toHaveBeenCalledWith(new Error('board broke'));
  });

  it('keeps working after it stops a cycle of effects', () => {
    const ping = signal(0);
    const pong = signal(0);
    const stopPing = effect(() => {
      ping.value = pong.value + 1;
    });

    expect(() =>
      effect(() => {
        pong.value = ping.value + 1;
      })
    ).toThrow(/^@reely\/signals: a cycle of effects.*peek\(\)/);
    stopPing();

    const lap = signal(0);
    const seen: number[] = [];
    effect(() => void seen.push(lap.value));
    lap.value = 1;
    expect(seen).toStrictEqual([0, 1]);
  });

  it('keeps running an effect that was waiting when it stopped a cycle', () => {
    const ping = signal(0);
    const pong = signal(0);
    const other = signal(0);
    const spy = vi.fn(() => {
      ping.value = pong.value + other.value + 1;
    });
    effect(spy);
    const stopPong = withOwner((dispose) => {
      expect(() =>
        effect(() => {
          pong.value = ping.value + 1;
        })
      ).toThrow(/^@reely\/signals: a cycle of effects.*peek\(\)/);
      return dispose;
    });
    stopPong();
    const runs = spy.mock.calls.length;

    other.value = 99;

    expect(spy.mock.calls.length).toBe(runs + 1);
  });

  it('runs an effect again for what an effect nested in it writes on its first run', () => {
    const open = signal(true);
    const seen: boolean[] = [];

    effect(() => {
      seen.push(open.value);
      effect(() => {
        if (open.peek()) {
          open.value = false;
        }
      });
    });

    expect(seen).toStrictEqual([true, false]);
  });

  it('never runs again an effect whose creation threw', () => {
    const s = signal(0);
    const t = signal(0);
    effect(() => {
      t.value = s.value + 1;
    });
    const broken = vi.fn(() => {
      t.value;
      s.value = 1;
      throw new Error('broken');
    });

    expect(() => effect(broken)).toThrow('broken');

    expect(broken).toHaveBeenCalledOnce();
  });

  it('keeps an effect whose first run succeeded when another one throws in the flush after it, until its owner goes', () => {
    const lap = signal(0);
    const crashed = signal(false);
    const seen: number[] = [];
    const dispose = withOwner((dispose) => {
      effect(() => {
        if (crashed.value) {
          throw new Error('board broke');
        }
      });
      expect(() =>
        effect(() => {
          seen.push(lap.value);
          crashed.value = true;
        })
      ).toThrow('board broke');
      return dispose;
    });

    lap.value = 1;
    dispose();

    expect(seen).toStrictEqual([0, 1]);
    expect(subscriberCount(lap)).toBe(0);
  });

  it('reads a chain of a thousand computeds', () => {
    const head = signal(0);
    let last: { readonly value: number } = head;
    for (let i = 0; i < 1000; i++) {
      const previous = last;
      last = computed(() => previous.value + 1);
    }
    const seen: number[] = [];
    effect(() => void seen.push(last.value));

    head.value = 1;

    expect(seen).toStrictEqual([1000, 1001]);
  });

  it('tells a subscriber the value now, `undefined` included, and after every change', () => {
    const lap = signal<number | undefined>(undefined);
    const heard: unknown[] = [];
    subscribe(lap, (value) => void heard.push(value));

    lap.value = 2;
    lap.value = 3;

    expect(heard).toStrictEqual([undefined, 2, 3]);
  });

  it('tells a subscriber the value before, `undefined` on the first call', () => {
    const lap = signal(1);
    const heard: [number, number | undefined][] = [];
    subscribe(lap, (value, previous) => void heard.push([value, previous]));

    lap.value = 2;
    lap.value = 3;

    expect(heard).toStrictEqual([
      [1, undefined],
      [2, 1],
      [3, 2],
    ]);
  });

  it('hears what its own callback writes, unlike a run of an effect', () => {
    const open = signal(true);
    const heard: boolean[] = [];
    subscribe(open, (value) => {
      heard.push(value);
      open.value = false;
    });

    open.value = true;

    expect(heard).toStrictEqual([true, false, true, false]);
  });

  it('releases a subscription with its owner, and the cleanups of a call before the next call', () => {
    const lap = signal(1);
    const released: number[] = [];
    const stop = withOwner((dispose) => {
      subscribe(lap, (value) => onCleanup(() => released.push(value)));
      return dispose;
    });

    lap.value = 2;
    stop();
    lap.value = 3;

    expect(released).toStrictEqual([1, 2]);
    expect(subscriberCount(lap)).toBe(0);
  });

  it('tells a subscriber of a computed nothing when the new value is the same by `Object.is`, `NaN` included', () => {
    const lap = signal(1);
    const ratio = computed(() => (lap.value > 0 ? Number.NaN : 0));
    const heard = vi.fn();
    subscribe(ratio, heard);

    lap.value = 2;

    expect(heard).toHaveBeenCalledOnce();
  });

  it('releases every source of a computed chain when its last effect is disposed', () => {
    const lap = signal(1);
    const double = computed(() => lap.value * 2);
    const label = computed(() => `lap ${double.value}`);
    const stop = effect(() => void label.value);

    stop();

    expect([subscriberCount(lap), subscriberCount(double), subscriberCount(label)]).toStrictEqual([0, 0, 0]);
  });

  it('releases a signal read through a computed that a subscriber and an effect share, once both are gone', () => {
    const lap = signal(0);
    const double = computed(() => lap.value * 2);
    const unsubscribe = subscribe(double, noop); // as a binding does
    const tick = signal(0);
    const stop = effect(() => void (tick.value, double.value));
    lap.value = 1; // the effect reads `double` in the same flush as the subscriber

    stop();
    unsubscribe();

    expect(subscriberCount(lap)).toBe(0);
  });

  it('subscribes an effect to a computed it peeked before reading', () => {
    const lap = signal(1);
    const double = computed(() => lap.value * 2);
    const seen: number[] = [];
    effect(() => {
      double.peek();
      seen.push(double.value);
    });

    lap.value = 2;

    expect(seen).toStrictEqual([2, 4]);
  });

  it('runs a subscriber callback untracked', () => {
    const lap = signal(1);
    const other = signal(0);
    const heard = vi.fn((value: number) => value + other.value);
    subscribe(lap, heard);

    other.value = 1;

    expect(heard).toHaveBeenCalledOnce();
  });

  it("runs the effects an effect's first run triggers after that run", () => {
    const lap = signal(0);
    const order: string[] = [];
    effect(() => void order.push(`watch ${lap.value}`));

    effect(() => {
      order.push('start');
      lap.value = 1;
      order.push('end');
    });

    expect(order).toStrictEqual(['watch 0', 'start', 'end', 'watch 1']);
  });

  it('prints the current value of a computed', () => {
    const lap = signal(1);
    const label = computed(() => `lap ${lap.value}`);
    expect(String(label)).toBe('lap 1');

    lap.value = 2;

    expect([String(label), `${label}`, JSON.stringify({ label })]).toStrictEqual([
      'lap 2',
      'lap 2',
      '{"label":"lap 2"}',
    ]);
  });

  it('does not run an effect again for what its own run writes, untracked too', () => {
    const lap = signal(0);
    const spy = vi.fn(() => {
      lap.value;
      untracked(() => (lap.value = lap.peek() + 1));
    });

    effect(spy);

    expect([spy.mock.calls.length, lap.peek()]).toStrictEqual([1, 1]);
  });

  it('runs once an effect that writes a signal it read through a computed', () => {
    const lap = signal(0);
    const next = computed(() => lap.value + 1);
    const spy = vi.fn(() => {
      if (next.value < 3) {
        lap.value = next.value;
      }
    });

    effect(spy);

    expect(spy).toHaveBeenCalledOnce();
  });

  it('releases an effect created into a cycle with its owner', () => {
    const ping = signal(0);
    const pong = signal(0);
    const stop = withOwner((dispose) => {
      effect(() => {
        ping.value = pong.value + 1;
      });
      expect(() =>
        effect(() => {
          pong.value = ping.value + 1;
        })
      ).toThrow(/cycle/);
      return dispose;
    });

    stop();

    expect([subscriberCount(ping), subscriberCount(pong)]).toStrictEqual([0, 0]);
  });

  it('runs an effect once per write and once per batch', () => {
    const a = signal(0);
    const b = signal(0);
    const spy = vi.fn(() => void (a.value + b.value));
    effect(spy);

    a.value = 1;
    batch(() => {
      a.value = 2;
      b.value = 2;
    });

    expect(spy).toHaveBeenCalledTimes(3);
  });

  describe('an effect that writes a signal it read', () => {
    it('clamps it again after a later write (README, Self-referencing in effects)', () => {
      const laps = signal(0);
      const spy = vi.fn(() => {
        if (laps.value > 10) {
          laps.value = 10;
        }
      });
      effect(spy);

      laps.value = 20;
      laps.value = 30;

      expect([spy.mock.calls.length, laps.value]).toStrictEqual([3, 10]);
    });

    it('still hears the other signals of a computed it read', () => {
      const a = signal(0);
      const b = signal(0);
      const sum = computed(() => a.value + b.value);
      const spy = vi.fn(() => {
        if (sum.value > 10) {
          a.value = 0;
        }
      });
      effect(spy);

      a.value = 20;
      b.value = 1;

      expect(spy).toHaveBeenCalledTimes(3);
    });

    it('clamps it again after a later write when it read the signal through a computed', () => {
      const laps = signal(0);
      const read = computed(() => laps.value);
      const spy = vi.fn(() => {
        if (read.value > 10) {
          laps.value = 10;
        }
      });
      effect(spy);

      laps.value = 20;
      laps.value = 30;

      expect([spy.mock.calls.length, laps.value]).toStrictEqual([3, 10]);
    });
  });

  describe('what a run writes itself', () => {
    it('takes one step per write from outside when it counts up to a limit', () => {
      const x = signal(0);
      effect(() => {
        if (x.value < 10) {
          x.value++;
        }
      });
      expect(x.peek()).toBe(1);

      x.value = 5;

      expect(x.peek()).toBe(6);
    });

    // the same rule through a computed: extracting one must not change what runs
    it('leaves the effect with the value it saw of a computed until the next write from outside', () => {
      const a = signal(1);
      const d = computed(() => a.value * 10);
      const seen: number[] = [];
      effect(() => {
        seen.push(d.value);
        if (a.peek() === 1) {
          a.value = 2;
        }
      });
      expect([seen, d.value]).toStrictEqual([[10], 20]);

      a.value = 3;

      expect(seen).toStrictEqual([10, 30]);
    });

    it('is heard by the callback of a subscription, which is called again until the value settles', () => {
      const a = signal(1);
      const d = computed(() => a.value * 10);
      const seen: number[] = [];

      subscribe(d, (value) => {
        seen.push(value);
        a.value = 2;
      });

      expect(seen).toStrictEqual([10, 20]);
    });
  });

  describe('the order of a flush', () => {
    it('runs effects in the order they subscribed to the signal, which a dependency read again goes to the back of', () => {
      const lap = signal(0);
      const watching = signal(true);
      const order: string[] = [];
      effect(() => void (watching.value && order.push(`first ${lap.value}`)));
      effect(() => void order.push(`second ${lap.value}`));
      watching.value = false;
      watching.value = true;
      order.length = 0;

      lap.value = 1;

      expect(order).toStrictEqual(['second 1', 'first 1']);
    });

    it('runs the readers of a computed together, at the place of the computed', () => {
      const lap = signal(0);
      const double = computed(() => lap.value * 2);
      const order: string[] = [];
      effect(() => void order.push(`a${double.value}`));
      effect(() => void order.push(`b${lap.value}`));
      effect(() => void order.push(`c${double.value}`));
      order.length = 0;

      lap.value = 1;

      expect(order).toStrictEqual(['a2', 'c2', 'b1']);
    });

    it('runs the effects of a batch in the order of its writes', () => {
      const a = signal(0);
      const b = signal(0);
      const order: string[] = [];
      effect(() => void order.push(`a${a.value}`));
      effect(() => void order.push(`b${b.value}`));
      order.length = 0;

      batch(() => {
        b.value = 1;
        a.value = 1;
      });

      expect(order).toStrictEqual(['b1', 'a1']);
    });

    it('runs what an effect writes after that run, behind the effects already waiting', () => {
      const lap = signal(0);
      const best = signal(0);
      const order: string[] = [];
      effect(() => {
        if (lap.value > 0) {
          best.value = lap.value;
          order.push('wrote');
        }
      });
      effect(() => void (best.value > 0 && order.push('best')));
      effect(() => void (lap.value > 0 && order.push('waiting')));
      lap.value = 1;

      expect(order).toStrictEqual(['wrote', 'waiting', 'best']);
    });
  });

  describe('a cycle of effects', () => {
    const race = (): {
      ping: Signal<number>;
      pong: Signal<number>;
      double: () => number;
      heard: number[];
    } => {
      const ping = signal(0);
      const pong = signal(0);
      const double = computed(() => ping.value * 2);
      const heard: number[] = [];
      effect(() => {
        if (ping.value > 0) {
          pong.value = ping.value;
        }
      });
      effect(() => {
        if (pong.value > 0) {
          ping.value = pong.value + 1;
        }
      });
      effect(() => void heard.push(ping.value));
      return { ping, pong, double, heard };
    };

    it('keeps the writes made before it was stopped and drops the runs still waiting', () => {
      const { ping, pong, double, heard } = race();

      expect(() => (ping.value = 1)).toThrow(/a cycle of effects/);

      expect([ping.peek(), pong.peek(), double()]).toStrictEqual([51, 50, 102]);
      // the last write of `ping` never reached the third effect
      expect(heard.at(-1)).toBe(50);
    });

    it('keeps the effects subscribed: the next write runs them, and the cycle with them', () => {
      const { ping, heard } = race();
      expect(() => (ping.value = 1)).toThrow(/a cycle of effects/);

      expect(() => (ping.value = 1000)).toThrow(/a cycle of effects/);

      expect(heard).toContain(1000);
    });
  });

  describe('`equals`', () => {
    it.each([
      ['false', false],
      ['() => false', (): boolean => false],
    ] as const)('with `%s`, notifies every write of an object changed in place', (_name, equals) => {
      const garage = { cars: ['Volvo'] };
      const state = signal(garage, { equals });
      const counts: number[] = [];
      effect(() => void counts.push(state.value.cars.length));

      garage.cars.push('Saab');
      state.value = garage;

      expect(counts).toStrictEqual([1, 2]);
    });

    it('keeps a signal with its own `equals` a `Signal<unknown>`', () => {
      const lap: Signal<unknown> = signal(1, { equals: (previous, next) => previous === next });
      const leader: Signal<unknown> = signal('Ada', { equals: false });

      expect([lap.peek(), leader.peek()]).toStrictEqual([1, 'Ada']);
    });

    it('keeps the value and notifies nothing for a write `equals` finds unchanged, `update` included', () => {
      const first = { leader: 'Ada', lap: 3 };
      const standings = signal(first, { equals: (previous, next) => previous.leader === next.leader });
      const leaders: string[] = [];
      effect(() => void leaders.push(standings.value.leader));

      standings.value = { leader: 'Ada', lap: 4 };
      standings.update((current) => ({ ...current, lap: 5 }));
      const kept = standings.peek();
      standings.set({ leader: 'Grace', lap: 5 });

      expect(kept).toBe(first);
      expect(leaders).toStrictEqual(['Ada', 'Grace']);
    });

    it('keeps the value from before a batch that puts it back by its own `equals`', () => {
      const first = { leader: 'Ada', lap: 3 };
      const standings = signal(first, { equals: (previous, next) => previous.leader === next.leader });
      const leaders: string[] = [];
      effect(() => void leaders.push(standings.value.leader));

      batch(() => {
        standings.value = { leader: 'Grace', lap: 4 };
        standings.value = { leader: 'Ada', lap: 5 };
      });

      expect(standings.peek()).toBe(first);
      expect(leaders).toStrictEqual(['Ada']);
    });

    it.each([
      ['false', false],
      ['() => false', (): boolean => false],
    ] as const)('with `%s`, calls a subscriber on every write of an object changed in place', (_name, equals) => {
      const garage = { cars: ['Volvo'] };
      const state = signal(garage, { equals });
      const counts: number[] = [];
      subscribe(state, (value) => counts.push(value.cars.length));

      garage.cars.push('Saab');
      state.set(garage);
      state.update((current) => current);

      expect(counts).toStrictEqual([1, 2, 2]);
    });
  });
});

describe('an effect that returns a cleanup', () => {
  it('does not type-check, since the cleanup belongs to `onCleanup`', () => {
    const laps = signal(1);
    const runs: number[] = [];
    // @ts-expect-error an effect ignores a returned function; `onCleanup` registers it
    const stop = effect(() => () => runs.push(laps.value));
    const stopWithOnCleanup = effect(() => {
      const seen = laps.value;
      onCleanup(() => runs.push(-seen));
    });

    laps.value = 2;
    stop();
    stopWithOnCleanup();

    expect(runs).toEqual([-1, -2]);
  });
});
