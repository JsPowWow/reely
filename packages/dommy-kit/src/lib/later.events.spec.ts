// The README's "Data from a timer or a socket": both patterns, as written there.
import { effect, mount, onCleanup, signal, withOwner } from '@reely/dommy';
import { getOwner } from '@reely/signals';
import { subscriberCount } from '@reely/signals/testing';

import { flip, later } from '../index';

describe('later, driven from outside any owner', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('flashes from a signal a timer writes, and releases everything with the view', () => {
    const fastest = signal('');
    const flash = signal('');
    const dispose = mount(document.createElement('div'), () => {
      effect(() => {
        const car = fastest.value;
        flash.value = car;
        later(800, () => (flash.value = ''));
      });
      return null;
    });
    const laps = ['Lynx', 'Orca'];
    const feed = setInterval(() => (fastest.value = laps.shift() ?? fastest.peek()), 500);

    vi.advanceTimersByTime(500);
    const first = flash.value;
    vi.advanceTimersByTime(500);
    const second = flash.value;
    // Lynx's timer was cancelled by the next run, so it cannot cut Orca's flash short
    vi.advanceTimersByTime(700);
    const stillLit = flash.value;
    vi.advanceTimersByTime(100);
    const over = flash.value;
    fastest.value = 'Vega';
    dispose();
    clearInterval(feed);

    expect([first, second, stillLit, over]).toEqual(['Lynx', 'Orca', 'Orca', '']);
    expect(subscriberCount(fastest)).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("runs a socket's handler under the view's owner, and releases each message as it ends", () => {
    const notices = signal<string[]>([]);
    const released = vi.fn();
    let receive = (_data: string): void => undefined;
    const dispose = mount(document.createElement('div'), () => {
      const owner = getOwner();
      receive = (data) =>
        withOwner((release) => {
          onCleanup(released);
          notices.value = [...notices.value, data];
          later(3000, () => {
            notices.value = notices.value.slice(1);
            release();
          });
        }, owner);
      return null;
    });

    receive('pit');
    vi.advanceTimersByTime(3000);
    const releasedWhenOver = released.mock.calls.length;
    receive('flag');
    dispose();
    const pending = vi.getTimerCount();
    receive('late');
    const afterDispose = vi.getTimerCount();

    expect(releasedWhenOver).toBe(1);
    expect(released).toHaveBeenCalledTimes(3);
    expect([pending, afterDispose]).toEqual([0, 0]);
  });

  it('lets `flip` follow a signal from an effect, once the effect has written the DOM', () => {
    const order = signal('ab');
    const shown = signal('ab');
    const board = document.createElement('p');
    const seen: string[] = [];
    const dispose = mount(document.createElement('div'), () => {
      effect(() => {
        const next = order.value;
        later(0, () =>
          flip(board, () => {
            seen.push(board.textContent ?? '');
            shown.value = next;
            seen.push(board.textContent ?? '');
          })
        );
      });
      effect(() => {
        board.textContent = shown.value;
      });
      return board;
    });
    vi.advanceTimersByTime(1);
    seen.length = 0;

    order.value = 'ba';
    vi.advanceTimersByTime(1);
    dispose();

    expect(seen).toEqual(['ab', 'ba']);
  });
});
