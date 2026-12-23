import { computed, effect, signal } from '@reely/signals';

const tickets = signal(1);
const total = computed(() => tickets.value * 12.5);

const button = document.createElement('button');
button.onclick = (): number => tickets.value++;
effect(() => {
  button.textContent = `${tickets.value} tickets: €${total.value}`;
});

document.body.append(button);
