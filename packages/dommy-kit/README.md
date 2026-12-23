# @reely/dommy-kit

[Live docs](https://reely-free-dom.netlify.app/dommy-kit)

Browser helpers over [`@reely/signals`](https://www.npmjs.com/package/@reely/signals): a media query, an element's size, a canvas fitted to the screen, throttling, debouncing, storage, typed listeners, pointer holds, timers and FLIP moves. Each one that listens or times registers its release with the current owner, so it stops with the [`@reely/dommy`](https://www.npmjs.com/package/@reely/dommy) render, effect run or `withOwner` that created it; call them while rendering, since outside an owner nothing releases them. `debounced` holds nothing but its waiting call, so it works at module level too. Tree-shakeable: an app ships only the helpers it imports.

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

- `media(query)`, `size(element)` and `throttled(source, ms)` give computeds. `size` measures the element at once, or, for one a render has yet to insert, once the render is in, so a canvas has its size in the first frame. Without `ResizeObserver` (jsdom, an old browser), `size` keeps that measured size and follows nothing.
- `canvasFit(canvas)` keeps a canvas sharp, as below.
- `persisted(key, initial, { storage, is, onSaveError })` gives a signal, written to the storage only when it changes; what is read back must be of the kind of `initial`, or pass `is` to check it, which a nullable value (`persisted<string | null>('user', null, { is })`) must name; a storage that throws leaves it working in memory, and `onSaveError` hears the error. Signals on one key and storage object in a tab stay in step. It follows writes from other tabs, and resets to `initial` when one clears the storage, only for a real storage area (`localStorage` by default, `sessionStorage`). A wrapper of your own that takes an optional `is` can pass it on as `{ is }`; it then answers for a nullable value itself.
- `debounced(fn, ms)` calls `fn` with the latest arguments once the calls stop for `ms`; `.flush()` makes the waiting call now, `.cancel()` drops it, and so does disposing the view that made it, after which calls are ignored; to save on the way out instead, `onCleanup(save.flush)` after it.
- `listen(target, type, handler, options)` types the event by target and returns the function that removes it; `type` can be a list (`['pointerup', 'pointercancel']`).
- `hold(element, press, { prevent })` holds a press: `press` gets the `pointerdown` and returns `{ move, up }` for this press, or nothing to leave it alone. The pointer is captured, so its moves and release reach `element` off it too, and `up` runs once, on `pointerup`, `pointercancel` or a lost capture. One pointer at a time. `prevent: true` calls `preventDefault()` on the `pointerdown` of each press it holds, so the browser fires no `mousedown` for it. Give `element` `touch-action: none`, or a touch pans the page and cancels the press.
- `later(ms, fn)` runs `fn` once after `ms`, unless the view is disposed or the effect runs again first; it returns its own cancel. `later(0, fn)` runs after the render is in the document.
- `flip(container, change, options)` animates the direct children `change` moved, not those it added, each from where it is seen, so a reorder that lands mid-move does not jump. Nothing moves under reduced motion, or for a child with no box before or after (a hidden list, a row `change` shows). Without a `container` (a ref not yet set) `change` just runs.

## A canvas sized to its box and the screen

`canvasFit(canvas)` gives a computed of `{ ctx, width, height, dpr }`. It keeps the bitmap at `width × dpr` by `height × dpr` pixels and the 2d context scaled by `dpr`, so drawing is in CSS pixels and stays sharp. A new fit, after the box or the screen's pixel ratio changes, clears the canvas: draw in an effect that reads the signal.

```ts
import { effect, signal } from '@reely/dommy';
import { canvasFit } from '@reely/dommy-kit';

const lap = signal(0.25); // how far round the car is, 0 to 1
const track = document.createElement('canvas');
track.style.cssText = 'width: 100%; height: 40px';
const fit = canvasFit(track);

effect(() => {
  const { ctx, width, height } = fit.value;
  ctx.clearRect(0, 0, width, height);
  ctx.fillRect(lap.value * (width - 8), height / 2 - 4, 8, 8);
});
```

- Give the canvas its size in CSS. One without it takes its box from the bitmap, so `canvasFit` sets `style.width` and `style.height` to the box it had, and it no longer follows anything.
- `width` and `height` are 0 until the canvas has a box, such as one a render has yet to insert. A box that goes (`display: none`) keeps the last fit and the drawing.
- Without `ResizeObserver`, the canvas is fitted once, to the box it has then.
- Without `matchMedia`, `dpr` stays as it was on creation. A canvas that gives no 2d context makes `canvasFit` throw, so a canvas already used for WebGL is not for it.

## Recipes

### A keyed list whose rows glide

Give the list an object ref and make each write that reorders it through `flip`. `flip` measures around the call, so the write must reach the DOM inside it: not in a `batch` that is still open.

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
