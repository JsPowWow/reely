# @reely/dommy-kit

[Live docs](https://reely-free-dom.netlify.app/dommy-kit)

Browser helpers over [`@reely/signals`](https://www.npmjs.com/package/@reely/signals): a media query, an element's size, a canvas fitted to the screen, throttling, debouncing, storage, typed listeners, pointer holds, timers and FLIP moves. Whatever a helper listens to or schedules is released with its owner, which releases what was created under it: a [`@reely/dommy`](https://www.npmjs.com/package/@reely/dommy) render, an effect run or `withOwner`. So call the helpers while rendering: outside an owner nothing releases them (for a timer or a socket, see [below](#data-from-a-timer-or-a-socket)). `debounced` holds only its waiting call, so it works at module level too. Tree-shakeable: an app ships only the helpers it imports.

```sh
npm i @reely/dommy @reely/dommy-kit
```

`@reely/signals` is a peer dependency of both, installed with them: the kit and dommy share one signal graph and one owner.

It runs in browsers with `AbortSignal.any`, which `listen` and the helpers built on it use: Chrome and Edge 116+, Firefox 124+, Safari 17.4+ (Baseline 2024), and in Node 22+.

```ts
import { effect, signal } from '@reely/dommy';
import { debounced, flip, hold, later, listen, media, persisted, size, throttled } from '@reely/dommy-kit';

const phone = media('(max-width: 700px)'); // follows the media query
const theme = persisted('theme', 'light'); // kept in localStorage, synced across tabs
const draft = persisted('draft', '', { storage: sessionStorage }); // this tab only, until it closes

const menuOpen = signal(false);
listen(window, 'keydown', (event) => event.key === 'Escape' && (menuOpen.value = false)); // removed with the view
effect(() => {
  if (menuOpen.value) {
    later(5000, () => (menuOpen.value = false)); // closing it first, or disposing the view, cancels the timer
  }
});

const board = document.createElement('ol');
const box = size(board); // { width, height } through a ResizeObserver
const width = throttled(() => box.value.width, 500); // at most one change per 500 ms, the latest last
flip(board, () => board.append(...Array.from(board.children).reverse())); // rows glide to their new places

const saveNote = debounced((note: string) => localStorage.setItem('note', note), 400); // the last of quick calls
listen(window, 'pagehide', saveNote.flush); // makes a waiting call now
const dragging = signal(false);
hold(board, () => {
  dragging.value = true; // what this press does, or return nothing to leave it alone
  return { move: (event) => console.log(event.offsetY), up: () => (dragging.value = false) }; // off the board too
});

effect(() => console.log(phone.value, theme.value, width.value));
```

- `media(query)`, `size(element)` and `throttled(source, ms)` return computeds. `size` measures the element at once, or, if the render has not inserted it yet, right after it has, so a canvas has its size in the first frame. Without `ResizeObserver` (jsdom, an old browser), `size` keeps that measured size and follows nothing.
- `canvasFit(canvas)` keeps a canvas sharp, as below.
- `persisted(key, initial, { storage, is, onSaveError })` returns a signal, written to the storage only when it changes. A stored value is used only if it has the same type as `initial`, or passes `is` when you give one; `is` is required for a nullable value (`persisted<string | null>('user', null, { is })`). If the storage throws, the signal keeps working in memory, and a failed write is passed to `onSaveError`. Signals on one key and storage object in a tab stay in step. It follows writes from other tabs, and resets to `initial` when one clears the storage, only for a real storage area (`localStorage` by default, `sessionStorage`). A wrapper of your own can pass its optional `is` on as `{ is }`; checking nullable values is then up to the wrapper.
- `debounced(fn, ms)` calls `fn` with the latest arguments once the calls stop for `ms`; `.flush()` makes the waiting call now and `.cancel()` drops it. Disposing its owner drops it too, and later calls are ignored; to make the call on the way out instead, register `onCleanup(save.flush)` after creating it.
- `listen(target, type, handler, options)` types the event by target and returns a function that removes the listener; `type` can be a list (`['pointerup', 'pointercancel']`).
- `hold(element, press, { prevent })` holds a press: `press` gets the `pointerdown` and returns `{ move, up }` for this press, or nothing to leave it alone. The pointer is captured, so its moves and release reach `element` off it too, and `up` runs once, on `pointerup`, `pointercancel` or a lost capture. One pointer at a time. `prevent: true` calls `preventDefault()` on the `pointerdown` of each press it holds, so the browser fires no `mousedown` for it. `hold` returns a function that stops it. Give `element` `touch-action: none`, or a touch pans the page and cancels the press.
- `later(ms, fn)` runs `fn` once after `ms`, unless its owner is disposed first (in an effect, the next run does that); it returns a function that cancels it. With `0`, `fn` runs after the render is in the document.
- `flip(container, change, options)` runs `change` and animates the direct children it moved (not those it added). Each starts from where it is on screen, so a reorder during an earlier animation does not jump. Nothing is animated under reduced motion, or for a child that is not laid out before or after the change (a hidden list, a row that `change` reveals). Without a `container` (a ref not yet set), `change` just runs. Reorder at most once per animation (250 ms by default): rows moved more often never arrive and overlap in flight, so pace a fast feed with `throttled`.

## A canvas sized to its box and the screen

`canvasFit(canvas)` returns a computed of `{ ctx, width, height, dpr }`, called the fit; `dpr` is the screen's device pixel ratio. It keeps the bitmap at `width × dpr` by `height × dpr` pixels and the 2d context scaled by `dpr`, so you draw in CSS pixels and the result stays sharp. When the box or the pixel ratio changes, a new fit clears the canvas, so draw in an effect that reads the computed.

```ts
import { canvasFit } from '@reely/dommy-kit';
import { effect, signal } from '@reely/signals';

const lap = signal(0.25); // how far round the car is, 0 to 1

const track = document.createElement('canvas');
track.style.cssText = 'display: block; width: 100%; height: 40px';
document.body.append(track);

// `ctx` is the 2d context; `width` and `height` are CSS pixels
const fit = canvasFit(track);

// draws again on every new fit (a resize, another screen) and every new `lap`
effect(() => {
  const { ctx, width, height } = fit.value;
  ctx.clearRect(0, 0, width, height);
  ctx.fillRect(lap.value * (width - 8), height / 2 - 4, 8, 8);
});

track.addEventListener('click', () => (lap.value = (lap.value + 0.1) % 1));
```

- Give the canvas its size in CSS. Without one, its box follows the bitmap, so `canvasFit` fixes `style.width` and `style.height` at the size it had, and the canvas no longer resizes with the page.
- `width` and `height` are 0 until the canvas has a box, such as one a render has yet to insert. A box that goes (`display: none`) keeps the last fit and the drawing.
- Without `ResizeObserver`, the canvas is fitted once, to the box it has then.
- Without `matchMedia`, `dpr` stays as it was on creation. A canvas that gives no 2d context makes `canvasFit` throw, so a canvas already used for WebGL is not for it.

## Data from a timer or a socket

A timer or a socket calls back outside any owner: a `later` called there is held by nothing, so disposing the view does not cancel it. Create the helpers while rendering, and let the callback only write a signal:

```ts
import { effect, signal } from '@reely/dommy';
import { later } from '@reely/dommy-kit';

const fastest = signal(''); // the car of the fastest lap; a timer or a socket writes it
const flash = signal(''); // the car whose row is lit

// while rendering
effect(() => {
  const car = fastest.value;
  flash.value = car;
  later(800, () => (flash.value = '')); // the next lap, or disposing the view, cancels it
});
```

When each message needs a timer of its own, run the callback under the render's owner: capture it with `getOwner()` while rendering, and pass it to `withOwner`. Call `release` once the work is over, or the view keeps one small owner per message until it is disposed. After the view is disposed, such a `later` never runs.

```ts
import { onCleanup, signal, withOwner } from '@reely/dommy';
import { later } from '@reely/dommy-kit';
import { getOwner } from '@reely/signals';

const notices = signal<string[]>([]);

// while rendering
const owner = getOwner();
const socket = new WebSocket('wss://example.com/race');
onCleanup(() => socket.close());
socket.onmessage = (message) =>
  withOwner((release) => {
    notices.value = [...notices.value, String(message.data)];
    later(3000, () => {
      notices.value = notices.value.slice(1);
      release();
    });
  }, owner);
```

## Recipes

### A keyed list whose rows glide

Give the list an object ref and make each write that reorders it inside `flip`. `flip` measures before and after the call, so the write must reach the DOM during it: do not call `flip` inside a `batch` or an `effect`, whose writes reach the DOM only when they end. An effect can call it just after, from `later(0, () => flip(...))`.

```ts
import { For, li, ol, signal } from '@reely/dommy';
import { flip } from '@reely/dommy-kit';

const standings = signal(['Comet', 'Falcon', 'Lynx']);
const list: { current: HTMLOListElement | null } = { current: null };
const view = ol({ elementRef: list }, For({ each: standings, by: (car) => car, children: (car) => li(null, car) }));

// once `view` is in the document
flip(list.current, () => (standings.value = ['Lynx', 'Comet', 'Falcon']));
```

### Debouncing a signal

`debounced` waits out calls of a function. For a signal, `later` inside an effect is the debounce. Each run of the effect cancels the timer of the previous run, so only the last write waits out the delay.

```ts
import { effect, signal } from '@reely/dommy';
import { later } from '@reely/dommy-kit';

const note = signal(''); // what the driver types about the lap
const savedNote = signal('');

effect(() => {
  const text = note.value;
  later(800, () => (savedNote.value = text)); // saved 800 ms after typing stops
});
```

### Telling the user that saving failed

`persisted` keeps working in memory when the storage throws (a full quota, storage blocked in a private window), and tries it again on the next write. `onSaveError` hears the error, so the app can say so; the storage stays `localStorage`, so other tabs are still followed:

```ts
import { signal } from '@reely/dommy';
import { persisted } from '@reely/dommy-kit';

const tabOnly = signal(false); // say "saved in this tab only" once saving fails

const garage = persisted('garage', [{ car: 'Volvo 240', laps: 0 }], {
  onSaveError: (error) => {
    tabOnly.value = true;
    console.warn('The garage is not saved:', error);
  },
});
```

## Changelog

Every version is tagged [`release/@reely/dommy-kit/<version>`](https://github.com/JsPowWow/reely/tags); what went into it is in the
[commits of this package](https://github.com/JsPowWow/reely/commits/main/packages/dommy-kit).
