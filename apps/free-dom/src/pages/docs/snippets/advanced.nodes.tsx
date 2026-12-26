import { Show, signal } from '@reely/dommy';

export const onSale = signal(false);

// The signal holds data. Each place that
// shows the price builds its own node.
export const Price = (): Node => (
  <Show when={onSale} fallback={() => <span>€40</span>}>
    {() => <mark>€32</mark>}
  </Show>
);

// Not `signal(document.createElement('mark'))`:
// a node fits in one place.
