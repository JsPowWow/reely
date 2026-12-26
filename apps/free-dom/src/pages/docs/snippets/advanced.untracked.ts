import { effect, signal, untracked } from '@reely/dommy';

export const author = signal('Ada');
export const message = signal('');
export const log = signal<readonly string[]>([]);

// Runs for a new message, not for a new author name.
effect(() => {
  const text = message.value;
  if (text === '') return;
  const name = untracked(() => author.value); // or `author.peek()`
  log.value = [...log.peek(), `${name}: ${text}`];
});
