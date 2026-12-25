import { computed, effect, For, onCleanup, signal } from '@reely/dommy';
import { flip, later, throttled } from '@reely/dommy-kit';

import { say } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

import own from './demos.module.css';

const cars = ['Comet', 'Falcon', 'Lynx', 'Orca', 'Vega'];

// made up: each car takes turns at being the fastest
const gain = (car: number, tick: number): number =>
  3 + ((Math.floor(tick / 8) + car * 2) % 5);

// A timer changes the numbers five times a second, and the
// rows move at most once a second. All the helpers are made
// while rendering: the timer only writes signals.
export const LiveStandings = (): Node => {
  const points = signal(cars.map(() => 0));
  const paused = signal(false);
  const flashed = signal('');
  const list: { current: HTMLOListElement | null } = {
    current: null,
  };
  let tick = 0;

  // #region focus
  const pointsOf = (car: string): number =>
    points.value[cars.indexOf(car)] ?? 0;
  const ranking = computed(() =>
    [...cars].sort((a, b) => pointsOf(b) - pointsOf(a))
  );
  // how often the order is recomputed; the numbers stay live
  const order = throttled(ranking, 1000);

  // flip slides the rows its callback moves. An effect's writes
  // reach the DOM after it ends, so flip is called just after
  const shown = signal(order.value);
  effect(() => {
    const next = order.value;
    if (next[0] !== shown.peek()[0]) {
      flashed.value = next[0] ?? '';
    }
    later(0, () => flip(list.current, () => (shown.value = next)));
  });
  effect(() => {
    if (flashed.value) {
      later(600, () => (flashed.value = ''));
    }
  });
  // #endregion

  // a screen reader hears who leads, not every tick
  const leader = throttled(
    computed(() => order.value[0]),
    5000
  );

  effect(() => {
    if (paused.value) {
      return;
    }
    const timer = setInterval(() => {
      tick += 1;
      points.value = points.value.map((total, car) => total + gain(car, tick));
    }, 200);
    onCleanup(() => clearInterval(timer));
  });

  return (
    <div className={css.stack}>
      <ol className={own.screens} elementRef={list}>
        <For each={shown} by={(car) => car}>
          {(car) => (
            <li data-lead={() => String(flashed.value === car())}>
              <span>{car}</span>
              <span className={own.points}>
                {() => String(pointsOf(car()))}
              </span>
            </li>
          )}
        </For>
      </ol>
      <p className='visually-hidden' aria={{ ariaLive: 'polite' }}>
        {() => say('{car} leads', { car: leader.value ?? '' })}
      </p>
      <div className={css.row}>
        <button type='button' onClick={() => (paused.value = !paused.value)}>
          {() => say(paused.value ? 'Resume' : 'Pause')}
        </button>
      </div>
    </div>
  );
};
