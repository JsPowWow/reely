import { effect, getOwner, onCleanup, signal, withOwner } from '../index';
import { subscriberCount } from '../testing';

describe('withOwner', () => {
  it('releases what the work registered on dispose, the last registered first', () => {
    const released: string[] = [];
    const dispose = withOwner((dispose) => {
      onCleanup(() => released.push('timer'));
      onCleanup(() => released.push('socket'));
      return dispose;
    });
    const beforeDispose = [...released];

    dispose();

    expect(beforeDispose).toEqual([]);
    expect(released).toEqual(['socket', 'timer']);
  });

  it('disposes a nested owner with its parent, and a nested owner disposed first leaves the parent', () => {
    const released: string[] = [];
    const lap = signal(1);
    let disposeLeg = (): void => undefined;
    const disposeRace = withOwner((dispose) => {
      withOwner(() => onCleanup(() => released.push('lap board')));
      disposeLeg = withOwner((dispose) => {
        onCleanup(() => released.push('leg'));
        return dispose;
      });
      effect(() => lap.value);
      return dispose;
    });

    disposeLeg();
    disposeRace();

    expect(released).toEqual(['leg', 'lap board']);
    expect(subscriberCount(lap)).toBe(0);
  });

  it('runs every cleanup when some throw, rethrows the first error and reports every later one as uncaught', () => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    onTestFinished(() => void vi.unstubAllGlobals());
    const released: string[] = [];
    const dispose = withOwner((dispose) => {
      onCleanup(() => released.push('first'));
      onCleanup(() => {
        throw new Error('storage full');
      });
      onCleanup(() => {
        throw new Error('timer gone');
      });
      onCleanup(() => {
        throw new Error('socket closed');
      });
      return dispose;
    });

    expect(dispose).toThrow('socket closed');
    expect(released).toEqual(['first']);
    expect(reportError.mock.calls).toEqual([[new Error('timer gone')], [new Error('storage full')]]);
  });

  it('leaves nothing subscribed when the work throws', () => {
    const lap = signal(1);
    const released = vi.fn();

    expect(() =>
      withOwner(() => {
        effect(() => lap.value);
        onCleanup(released);
        throw new Error('broken board');
      })
    ).toThrow('broken board');
    expect(subscriberCount(lap)).toBe(0);
    expect(released).toHaveBeenCalledOnce();
  });

  it('rethrows the error of the work, not that of a cleanup released because of it, which is reported', () => {
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    onTestFinished(() => void vi.unstubAllGlobals());

    expect(() =>
      withOwner(() => {
        onCleanup(() => {
          throw new Error('socket closed');
        });
        throw new Error('broken board');
      })
    ).toThrow('broken board');

    expect(reportError.mock.calls).toEqual([[new Error('socket closed')]]);
  });

  it('runs work later under an owner captured with `getOwner`', () => {
    const released: string[] = [];
    let later = (): void => undefined;
    const dispose = withOwner((dispose) => {
      const owner = getOwner();
      later = (): void => withOwner(() => onCleanup(() => released.push('late row')), owner);
      return dispose;
    });

    later();
    dispose();

    expect(released).toEqual(['late row']);
  });

  it('releases at once what is registered with it after it was disposed; an effect never runs', () => {
    const lap = signal(1);
    const released: string[] = [];
    const seen: number[] = [];
    const owner = withOwner((dispose) => {
      dispose();
      effect(() => void seen.push(lap.value));
      onCleanup(() => released.push('timer'));
      return getOwner();
    });

    withOwner(() => {
      effect(() => void seen.push(lap.value));
      onCleanup(() => released.push('late row'));
    }, owner);
    lap.value = 2;

    expect(released).toEqual(['timer', 'late row']);
    expect(seen).toEqual([]);
    expect(subscriberCount(lap)).toBe(0);
  });

  it('keeps what it holds out of reach: only `withOwner` takes an owner', () => {
    withOwner(() => {
      // @ts-expect-error an owner is opaque
      expect(getOwner()?.cleanups).toBeUndefined();
    });
  });
});

describe('onCleanup', () => {
  it('is held by nothing outside an owner', () => {
    const released = vi.fn();

    onCleanup(released);

    expect(getOwner()).toBeNull();
    expect(released).not.toHaveBeenCalled();
  });
});

describe('the owner of an effect run', () => {
  it('releases at once what reaches it after the run is over, though the run registered nothing', () => {
    const lap = signal(1);
    const owners: ReturnType<typeof getOwner>[] = [];
    const released = vi.fn();
    effect(() => {
      lap.value;
      owners.push(getOwner());
    });

    lap.value = 2;
    withOwner(() => onCleanup(released), owners[0]);

    expect(released).toHaveBeenCalledOnce();
  });

  it('releases before the next run, as one batch, what was registered with it between runs', () => {
    const lap = signal(1);
    const left = signal('a');
    const right = signal('a');
    const seen: string[] = [];
    let owner = getOwner();
    effect(() => void seen.push(left.value + right.value));
    const dispose = effect(() => {
      lap.value;
      owner = getOwner();
    });

    withOwner(
      () =>
        onCleanup(() => {
          left.value = 'b';
          right.value = 'b';
        }),
      owner
    );
    lap.value = 2;
    dispose();

    expect(seen).toEqual(['aa', 'bb']);
  });
});
