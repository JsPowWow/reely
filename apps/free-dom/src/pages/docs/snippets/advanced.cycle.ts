import { effect, signal } from '@reely/dommy';

export const home = signal(0);
export const away = signal(0);

effect(() => {
  if (home.value > 0) away.value = home.value + 1;
});
effect(() => {
  if (away.value > 0) home.value = away.value + 1;
});

export const kickOff = (): void => {
  home.value = 1; // throws "a cycle of effects"
};
