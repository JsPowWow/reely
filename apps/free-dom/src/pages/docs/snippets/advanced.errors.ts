import { effect, signal } from '@reely/dommy';

const speed = signal(80);

effect(() => {
  if (speed.value > 300)
    throw new RangeError(`no car does ${speed.value} km/h`);
});

try {
  speed.value = 900; // the signal holds 900: a write is not undone
} catch (error) {
  console.warn(error);
}
speed.value = 120; // the effect runs again
