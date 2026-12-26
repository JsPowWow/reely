import { effect, signal, untracked } from '@reely/dommy';

export const driver = signal('Ada');
export const lap = signal(0);
export const log = signal<readonly string[]>([]);

// Runs for a new lap, not for a new driver name.
effect(() => {
  const number = lap.value;
  if (number === 0) return;
  const name = untracked(() => driver.value); // or `driver.peek()`
  log.value = [...log.peek(), `lap ${number}: ${name}`];
});
