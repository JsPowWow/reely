import { computed, signal } from '@reely/dommy';

// One signal per thing that changes:
// ticking a task writes only its `done`.
export const todos = signal([{ title: 'Buy milk', done: signal(false) }]);

// When an object stays one signal,
// read a field through a `computed`.
export const player = signal({ name: 'Ada', score: 0 });
export const playerName = computed(() => player.value.name);
// a new score reruns nothing that reads `playerName`
