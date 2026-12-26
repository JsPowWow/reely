import { batch, computed, effect, signal } from '@reely/dommy';

export const apples = signal(1);
export const pears = signal(0);
export const total = computed(() => apples.value * 2 + pears.value * 3);

effect(() => console.log(`Pay €${total.value}`)); // logs "Pay €2" now

apples.value = 2; // logs "Pay €4" before this line returns

batch(() => {
  apples.value = 3;
  pears.value = 1;
}); // logs "Pay €9" once
