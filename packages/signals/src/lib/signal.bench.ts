import { test } from 'vitest';

import { computed, effect, signal, withOwner } from '../index';

const COUNT = 1000;

// what the effects read goes here, so no run can be optimized away
const sink = new Float64Array(1);

test(`a write heard by ${COUNT} effects`, async ({ bench }) => {
  const lap = signal(0);
  withOwner(() => {
    for (let i = 0; i < COUNT; i++) {
      effect(() => {
        sink[0] = lap.value + i;
      });
    }
  });
  await bench('write', () => {
    lap.value++;
  }).run();
});

test('a diamond: one write, two computeds, one effect', async ({ bench }) => {
  const speed = signal(1);
  const double = computed(() => speed.value * 2);
  const triple = computed(() => speed.value * 3);
  const sum = computed(() => double.value + triple.value);
  withOwner(() =>
    effect(() => {
      sink[0] = sum.value;
    })
  );
  await bench('write', () => {
    speed.value++;
  }).run();
});

test(`${COUNT} effects created and disposed`, async ({ bench }) => {
  const lap = signal(0);
  await bench('create and dispose', () => {
    withOwner((dispose) => {
      for (let i = 0; i < COUNT; i++) {
        effect(() => {
          sink[0] = lap.value;
        });
      }
      dispose();
    });
  }).run();
});
