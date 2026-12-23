import { test } from 'vitest';

import { For, li, mount, signal, ul } from '../../index';

interface Racer {
  readonly id: number;
  readonly laps: number;
}

const COUNT = 1000;
const field: readonly Racer[] = Array.from({ length: COUNT }, (_, id) => ({ id, laps: 0 }));

const mountBoard = (initial: readonly Racer[]): ((next: readonly Racer[]) => void) => {
  const racers = signal(initial);
  mount(ul(), () =>
    For({ each: racers, by: (racer) => racer.id, children: (racer) => li(() => `${racer().id}: ${racer().laps}`) })
  );
  return (next) => {
    racers.value = next;
  };
};

// each bench alternates between two prepared lists, so building them is not measured
const alternate = (show: (next: readonly Racer[]) => void, other: readonly Racer[]): VoidFunction => {
  let flip = false;
  return () => {
    flip = !flip;
    show(flip ? other : field);
  };
};

test(`For of ${COUNT} rows: same keys, same order, one item changed`, async ({ bench }) => {
  const changed = field.map((racer) => (racer.id === COUNT / 2 ? { ...racer, laps: 1 } : racer));
  await bench('point update', alternate(mountBoard(field), changed)).run();
});

test(`For of ${COUNT} rows: two rows swap places`, async ({ bench }) => {
  const swapped = [...field];
  swapped[1] = { id: COUNT - 2, laps: 0 };
  swapped[COUNT - 2] = { id: 1, laps: 0 };
  await bench('swap', alternate(mountBoard(field), swapped)).run();
});

test(`For of ${COUNT} rows: order reversed`, async ({ bench }) => {
  await bench('reverse', alternate(mountBoard(field), field.toReversed())).run();
});
