import { test } from 'vitest';

import { li, mount, signal, ul } from '../index';

const COUNT = 1000;

test(`${COUNT} bound texts updated by one write`, async ({ bench }) => {
  const lap = signal(0);
  const board = ul();
  mount(board, () => Array.from({ length: COUNT }, (_, i) => li(() => lap.value + i)));
  await bench('write', () => {
    lap.value++;
  }).run();
});

test(`${COUNT} bound texts mounted and disposed`, async ({ bench }) => {
  const lap = signal(0);
  const board = ul();
  await bench('mount and dispose', () => {
    mount(board, () => Array.from({ length: COUNT }, (_, i) => li(() => lap.value + i)))();
  }).run();
});
