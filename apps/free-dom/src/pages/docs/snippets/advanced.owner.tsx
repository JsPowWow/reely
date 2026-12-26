import { mount, onCleanup, signal } from '@reely/dommy';

export const lap = signal(1);

const Scoreboard = (): Node => {
  const timer = setInterval(() => (lap.value += 1), 60_000);
  onCleanup(() => clearInterval(timer)); // undone by the owner
  return <p>Lap {lap}</p>; // the binding is owned too
};

export const openScoreboard = (slot: HTMLElement): VoidFunction =>
  mount(slot, () => <Scoreboard />);

// const close = openScoreboard(slot);
// close(); // the view goes, the timer stops,
//          // `lap` has no readers
