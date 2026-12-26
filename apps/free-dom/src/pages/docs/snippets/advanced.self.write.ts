import { effect, signal } from '@reely/dommy';

export const health = signal(80);

// Brought back to 100 after every write from outside.
effect(() => {
  if (health.value > 100) health.value = 100;
});

health.value = 130; // health is 100
health.value = 250; // 100 again
