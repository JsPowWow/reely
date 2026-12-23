import { batch, computed, effect, onCleanup, signal, withOwner } from '../index';
import { subscriberCount } from '../testing';

// what README "Errors" says
describe('errors', () => {
  const failAt = (laps: number, at: number): void => {
    if (laps === at) {
      throw new Error(`lap ${laps}`);
    }
  };

  it('throws the error of an effect at the write that ran it, after the other effects have run', () => {
    const lap = signal(1);
    const seen: number[] = [];
    effect(() => failAt(lap.value, 2));
    effect(() => failAt(lap.value, 2)); // only the first error is rethrown
    effect(() => seen.push(lap.value));

    expect(() => (lap.value = 2)).toThrow('lap 2');

    expect(lap.peek()).toBe(2);
    expect(seen).toEqual([1, 2]);
  });

  it('keeps an effect that threw subscribed to what it read before the throw', () => {
    const lap = signal(1);
    const flag = signal('green');
    const seen: string[] = [];
    effect(() => {
      failAt(lap.value, 2);
      seen.push(`${lap.value} ${flag.value}`);
    });

    expect(() => (lap.value = 2)).toThrow('lap 2');
    flag.value = 'red'; // not read by the run that threw
    lap.value = 3;

    expect(seen).toEqual(['1 green', '3 red']);
  });

  it('releases at once what the run that threw had registered', () => {
    const lap = signal(1);
    const released: number[] = [];
    effect(() => {
      const current = lap.value;
      onCleanup(() => released.push(current));
      failAt(current, 2);
    });

    expect(() => (lap.value = 2)).toThrow('lap 2');

    expect(released).toEqual([1, 2]);
  });

  it('subscribes nothing when the first run throws, and releases what was made under `withOwner`', () => {
    const lap = signal(1);

    expect(() => effect(() => failAt(lap.value, 1))).toThrow('lap 1');
    expect(() =>
      withOwner(() => {
        effect(() => lap.value);
        throw new Error('no grid');
      })
    ).toThrow('no grid');

    expect(subscriberCount(lap)).toBe(0);
  });

  it('throws from a `batch` once its writes are made', () => {
    const lap = signal(1);
    const flag = signal('green');
    effect(() => failAt(lap.value, 2));

    expect(() =>
      batch(() => {
        lap.value = 2;
        flag.value = 'red';
      })
    ).toThrow('lap 2');
    expect(flag.peek()).toBe('red');
  });

  it('rethrows what a computed threw on every read, until what it read changes', () => {
    const lap = signal(2);
    const pace = computed(() => {
      failAt(lap.value, 2);
      return lap.value;
    });

    expect(() => pace.value).toThrow('lap 2');
    expect(() => pace.value).toThrow('lap 2');
    lap.value = 3;

    expect(pace.value).toBe(3);
  });

  it('never calls a function an effect returns: a cleanup is registered with `onCleanup`', () => {
    const lap = signal(1);
    const returned = vi.fn();
    const registered = vi.fn();
    const dispose = effect(() => {
      onCleanup(registered);
      return lap.value > 0 ? returned : undefined;
    });

    lap.value = 2;
    dispose();

    expect(returned).not.toHaveBeenCalled();
    expect(registered).toHaveBeenCalledTimes(2);
  });
});
