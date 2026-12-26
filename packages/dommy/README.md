# @reely/dommy

[Live docs](https://reely-free-dom.netlify.app/dommy)

Real DOM from tag factories and JSX, bound to signals. There is no virtual DOM and no re-render: a component runs once, and a signal updates exactly the one text node or attribute bound to it.

## Install

```sh
npm i @reely/dommy
```

It has no third-party dependencies, only packages from the same repo: `@reely/basics` (small helpers), `@reely/router` (behind `@reely/dommy/router`) and, as a peer that npm installs with it, `@reely/signals`, so an app holds one signal graph. It ships ES modules with TypeScript types.

It needs TypeScript 5.4 or newer. It runs in browsers with `AbortSignal.any`, which it uses to release listeners: Chrome and Edge 116+, Firefox 124+, Safari 17.4+ (Baseline 2024), and in Node 22+.

## A complete example

A character counter, the whole program in one `main.tsx`:

```tsx
import { mount, signal } from '@reely/dommy';

const message = signal('');

mount(document.body, () => (
  <div>
    <label>
      Message <textarea maxLength={280} onInput={(event) => message.set(event.currentTarget.value)} />
    </label>
    <p>
      <output>{() => 280 - message.value.length}</output> characters left
    </p>
  </div>
));
```

Each keystroke changes the text of one text node inside `<output>`; nothing else in the page is touched.

## TypeScript and JSX setup

`tsconfig.json`, for TypeScript 5.4 and newer:

```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "react-jsx",
    "jsxImportSource": "@reely/dommy"
  }
}
```

TypeScript 6 defaults to settings like the first four, 5.x does not: without the two module options it cannot find `@reely/dommy/jsx-runtime`. A project that runs in Node without a bundler takes `"module": "nodenext"` in place of the two module options.

esbuild: `--jsx=automatic --jsx-import-source=@reely/dommy`. Vite takes the same two options from `tsconfig.json`.

## Contents

- Views: [Elements](#elements), [Custom elements and events](#custom-elements-and-events), [Components](#components), [SVG](#svg)
- State: [Signals](#signals), [Bindings](#bindings), [Lists](#lists), [Conditions](#conditions), [Async](#async)
- Lifetime and failures: [Mount and clean up](#mount-and-clean-up), [Errors](#errors), [Development warnings](#development-warnings), [Testing a view](#testing-a-view)
- Around the core: [Coming from React or Solid](#coming-from-react-or-solid), [Router](#router), [Kit](#kit), [State machines](#state-machines), [Security](#security), [Advanced topics](#advanced-topics)

With live demos: [Getting started](https://reely-free-dom.netlify.app/dommy/docs/getting-started), [all docs topics](https://reely-free-dom.netlify.app/dommy/docs), [API reference](https://reely-free-dom.netlify.app/dommy/api), [reely built step by step](https://reely-free-dom.netlify.app/dommy/evolution).

## Elements

Every HTML tag is a factory that returns a real element: props first, children after. JSX compiles to the same calls.

```tsx
import { a, li, ul } from '@reely/dommy';

const links = ul({ className: 'links' }, li(null, a({ href: '/docs' }, 'Docs')));
const same = (
  <ul className='links'>
    <li>
      <a href='/docs'>Docs</a>
    </li>
  </ul>
);
```

TypeScript types every JSX expression as one type, whatever its tag, and in dommy that is `Node`: `const field: HTMLInputElement = <input />` does not compile, and `<input />` has no `.value` or `.focus()` to call. No JSX typing can change this. Where the element itself is needed, take it from the tag's factory, or from `elementRef`:

```tsx
import { input } from '@reely/dommy';

const search = input({ type: 'search' }); // an `HTMLInputElement`
search.value = 'tyres';

// in JSX, `elementRef` gets the element, typed by the tag
const form = (
  <form>
    <input elementRef={(field) => (field.value = 'slicks')} />
  </form>
);
```

- Props are named as DOM properties: `className`, `htmlFor`, `tabIndex`, and in lowercase where the DOM writes them so: `autocomplete`, `autofocus`. Attributes are set before the children. State that the user or the media changes (`value`, `valueAsNumber`, `checked`, `selected`, `selectedIndex`, `indeterminate`, `muted`, `volume`, `currentTime`, `playbackRate`) and its defaults (`defaultValue`, `defaultChecked`, `defaultSelected`, `defaultMuted`, `defaultPlaybackRate`) are set as properties after the children, so `<select value="b">` selects its option `b`. The `value` of an `<input>` takes a number too (`<input type="number" value={laps} />`); reading it back gives a string, or use `valueAsNumber`. A `select` keeps that choice (`value` or `selectedIndex`) when its options change later, as `For` or `Await` render them: it is written again in a microtask. A static one stands only until the user picks another.
- `list` and `form`, which the DOM types as elements, take an id: `<input list="cities" />`.
- `styles={{ marginTop: '1rem', '--accent': 'red' }}` sets inline styles, custom properties included.
- `aria={{ role: 'status', ariaLabel: 'Cart total' }}` sets `role` and `aria-*` attributes. A true/false state, such as `ariaPressed` or `ariaExpanded`, also takes a boolean: `ariaPressed: on` renders `aria-pressed="true"` or `"false"`.
- Handler props take a function, named the DOM way (`onkeydown`) or in camelCase with every word capitalised, as in React (`onKeyDown`, `onPointerMove`; `dblclick` is `onDblClick`). The event and `event.currentTarget` are typed by the element. For listener options, pass `{ handleEvent, once, capture, passive, signal }` instead of the function, and an array for several listeners. A string is never rendered as an inline handler. `on:` before a name listens to exactly that event, its case and dashes kept ([Custom elements and events](#custom-elements-and-events)).
- `elementRef` gets the element: an object from `createObjectReference()` of `@reely/basics`, or a function `(element) => void`. A property that takes an object, such as a `<video>`'s `srcObject`, is set through it.
- Text is always inserted as text, so user input cannot become markup.

## Custom elements and events

A custom element needs no typing of dommy's own: declare its tag in the DOM's `HTMLElementTagNameMap`, as `querySelector` expects too, and JSX and `createElement` take it, typed as its class. A custom event is declared in `HTMLElementEventMap` and bound with `on:` before its exact name; `onRatingChange` would listen to `ratingchange`.

```tsx
import { mount, signal } from '@reely/dommy';

class StarRating extends HTMLElement {
  static observedAttributes = ['stars'];

  get stars(): number {
    return Number(this.getAttribute('stars'));
  }

  set stars(value: number) {
    this.setAttribute('stars', String(value));
  }

  attributeChangedCallback(_name: string, _previous: string | null, next: string | null): void {
    this.textContent = '★'.repeat(Number(next));
  }

  connectedCallback(): void {
    this.onclick = () => this.dispatchEvent(new CustomEvent('rating-change', { detail: 5 }));
  }
}
customElements.define('star-rating', StarRating);

declare global {
  interface HTMLElementTagNameMap {
    'star-rating': StarRating;
  }
  interface HTMLElementEventMap {
    'rating-change': CustomEvent<number>;
  }
}

const stars = signal(3);

mount(document.body, () => <star-rating stars={stars} on:rating-change={(event) => stars.set(event.detail)} />);
```

- The props are the class's writable string, number and boolean properties. As on any element, a string or a number is set as the attribute of that name (which HTML lowercases), so the element observes it; a boolean the element has a property for is set as that property, as is the state above (`value`, `checked`…); an object goes through `elementRef`.
- JSX also takes an attribute with a dash, such as `max-stars`, which TypeScript does not check.
- An element from a library usually declares both maps itself.
- An event that is not declared still binds with `on:`, and gives an `Event`.

## Components

A component is a function of props that runs once. It returns a `ReelyNode`, the counterpart of React's `ReactNode`: a node, text, a number, a getter, nothing (`null`, `undefined`, a boolean) or a list of these. `children` are a `ReelyNode` too.

A JSX expression is always a `Node`, ready for `append`. A tag gives its element; a component that returns anything else gives a `DocumentFragment` holding it.

```tsx
import { signal } from '@reely/dommy';
import type { ReelyNode } from '@reely/dommy';

const unread = signal(3);
const Link = ({ href, children }: { href: string; children?: ReelyNode }): Node => <a href={href}>{children}</a>;
const Unread = (): ReelyNode => () => `Inbox (${unread.value})`;

document.body.append(
  <Link href='/inbox'>
    <Unread />
  </Link>
);
```

A component is a plain function, so it can be called as one: `mount(el, () => Card({ file }))` is `<Card file={file} />`; `createElement(Card)` needs props only when `Card` has a required one. A component that wraps an element types its props with `MaybeReactive<T>` (a value, or a signal or getter of it), `DOMElementStyles` and `DOMElementAria`, and fits the `Component` type.

A fragment, whether from such a component, `<>…</>`, `Show`, `Keyed`, `Await` or `For`, empties into its parent on `append`, so place it once. To move or remove it later, keep it inside an element, or render it with `mount`.

## Signals

The signals are [`@reely/signals`](https://www.npmjs.com/package/@reely/signals), re-exported; its README covers owners and the testing entry. In short, an owner collects what has to be released (effects, `onCleanup` callbacks), and disposing it releases all of them; every `mount`, flow branch (of `Show`, `For` and the like) and effect run has its own.

```ts
import { batch, computed, effect, signal, untracked } from '@reely/dommy';

const tickets = signal(1);
const total = computed(() => tickets.value * 12.5); // euros

effect(() => console.log(`Pay €${total.value}`)); // runs now, then after every change
batch(() => {
  tickets.value += 1; // effects run once, when the batch ends
  tickets.value += 1;
});
untracked(() => tickets.value); // reads without subscribing; same as `tickets.peek()`

// the style of Angular works as well: a signal and a computed are functions
tickets(); // reads, as `tickets.value` does
tickets.set(4); // writes, as `tickets.value = 4` does
tickets.update((n) => n + 1); // writes from the value, read without subscribing
total(); // a computed reads the same way
```

Pick the style you like; the two mix freely.

Effects run synchronously. A write of an equal value (`Object.is`, or the `equals` you pass) changes nothing. A signal holds any value, a function included: `set` and `.value =` store it; `update` calls only the function you pass it.

```ts
import { signal } from '@reely/dommy';

const garage = { cars: ['Volvo'] };
const state = signal(garage, { equals: false }); // changed in place: every write notifies
garage.cars.push('Saab');
state.value = garage;

const standings = signal({ leader: 'Ada', lap: 3 }, { equals: (previous, next) => previous.leader === next.leader });
standings.value = { leader: 'Ada', lap: 4 }; // the same leader: nothing is notified, the value stays
```

`equals` decides whether the signal notifies. What derives from it compares its own result by `Object.is`: a `computed` that returns the same object notifies nothing, so derive the part that changes (`() => state.value.cars.length`). `For` re-reads its list on every notification, so a list changed in place gets its rows added, removed and moved; an item changed in place keeps its row as it was, so give a changed item a new object.

Each run of an effect has its own owner: `onCleanup` inside it runs before the next run and when the effect is disposed, and the effects it created go with it.

```ts
import { effect, onCleanup, signal } from '@reely/dommy';

const draft = signal('');
const typing = signal(false); // shows "typing…" to the other side of a chat

effect(() => {
  if (draft.value === '') return;
  typing.value = true;
  const timer = setTimeout(() => (typing.value = false), 2000);
  onCleanup(() => clearTimeout(timer)); // the next keystroke, or dispose, cancels it
});
```

## Bindings

A signal, or any function, in a child or a prop (other than `on*` and `elementRef`) is bound: when the signals it reads change, dommy writes the new value to that one node or attribute.

```tsx
import { signal } from '@reely/dommy';

const uploaded = signal(0); // percent

const progress = (
  <progress value={uploaded} max={100} className={() => (uploaded.value === 100 ? 'done' : 'uploading')}>
    {() => `${uploaded.value}%`}
  </progress>
);
```

A template string is a plain string: ``{`${uploaded}%`}`` renders the value it had then and never updates. Put it in a function, ``{() => `${uploaded}%`}``, or keep the signal a child of its own, `{uploaded}%`.

A function child renders text; to switch between nodes, use `Show` or `Keyed`. To toggle one class among static ones, bind the whole `className`: `className={() => (flash.value ? 'cell flash' : 'cell')}`, still one attribute write per change. A bound `null` or `undefined` removes the attribute; the state above goes back to what a new element has: an empty value, `false`, `volume={1}`, `playbackRate={1}`, `currentTime={0}`, `selectedIndex={-1}`. A boolean prop (`hidden`, `disabled`, `autoplay`, `noValidate`) takes `true` and `false`: they are written to the element's property, or, where it has none, add or remove the attribute.

## Coming from React or Solid

| There                                                 | In dommy                                                                                                        |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| A component runs again (React)                        | It runs once. `{count}` and `{() => count.value * 2}` stay bound; `{count.value}` is read once                  |
| `useState`, `createSignal`                            | `signal`                                                                                                        |
| `useMemo`, `createMemo`                               | `computed`                                                                                                      |
| An effect returns its cleanup (React)                 | `onCleanup` inside `effect`; an effect that returns a function is a type error                                  |
| A ref or a JSX variable typed as its element          | A JSX tag is a `Node`: take the element from [its factory or `elementRef`](#elements)                           |
| `class`, `for`, `classList`                           | `className`, `htmlFor`, a bound `className`                                                                     |
| `style={{ color: 'red' }}`                            | `styles={{ color: 'red' }}`, an object only                                                                     |
| `ref`                                                 | `elementRef`                                                                                                    |
| `strokeWidth` on SVG                                  | `stroke-width`, as SVG writes it                                                                                |
| `onChange` on each keystroke (React)                  | `onInput`. `onChange` also compiles, but is the DOM's `change` event                                            |
| `onDoubleClick`                                       | `onDblClick`                                                                                                    |
| `autoFocus`, `autoComplete`                           | `autofocus`, `autocomplete`                                                                                     |
| `dangerouslySetInnerHTML`, `innerHTML`                | No prop: children are the content, `elementRef` reaches the element                                             |
| `items.map(…)` with `key`                             | [`<For each={items} by={…}>`](#lists); `key` is ignored                                                         |
| `when={count > 0}` (Solid)                            | `when={() => count.value > 0}`: a signal or a getter, not a boolean                                             |
| `{count()}` stays live (Solid's compiler wraps it)    | No compiler: `{count()}` is read once. Write `{count}` or `{() => count()}`                                     |
| Props are tracked getters; do not destructure (Solid) | Props are plain values: destructure freely, and pass the signal or a getter, not its value, to keep a prop live |
| `<Switch>`/`<Match>` (Solid)                          | `Keyed` over the case, or nested `Show`                                                                         |
| `<Index>` (Solid): a row per position                 | `For` over the positions, `by` the position; a row reads `() => cells.value[at()]`                              |
| `<Suspense>` (Solid)                                  | [`Await`](#async) around the one promise, or `Promise.all`                                                      |

Not in dommy, by choice, with what to use instead:

- **Context** (`createContext`, `useContext`): pass a prop, or import a signal from a module.
- **Error boundary**: `catch` on `Await` and `Router`. Everything else rethrows to the write that caused it, see [Errors](#errors).
- **Portal**: `onCleanup(mount(layer, () => <Toast />))` in a component renders into another parent and is released with the component.
- **Store** (`createStore`, nested proxies): a signal per field that changes alone, `computed` for what derives from them, a new object for a changed item.
- **SSR and hydration**: dommy renders in the browser only.

## Lists

`For` renders one row per key, once. When the items change, a row whose key stays keeps its nodes, so focus, selection and state inside it survive; only rows that changed places are moved, new keys get new rows, and gone rows are removed with their subscriptions. The key prop is `by`, because JSX keeps `key` for itself.

```tsx
import { For, signal } from '@reely/dommy';

interface Track {
  id: string;
  title: string;
  plays: number;
}

const playlist = signal<readonly Track[]>([]);

const tracks = (
  <ol>
    <For each={playlist} by={(track) => track.id}>
      {(track, index) => (
        <li className={() => (index() === 0 ? 'up-next' : '')}>
          {() => track().title} ({() => track().plays} plays)
        </li>
      )}
    </For>
  </ol>
);

playlist.value = [...playlist.value].sort((one, other) => other.plays - one.plays); // most played first: moves rows, rewrites changed text
```

`track()` and `index()` follow later updates of that key. `each` is a list that changes: a signal or `computed` kept in a variable, or a getter (`each={() => race.value.laps}`). For a list that never changes, use `.map()`. An array in `each` (`each={laps.value}`) is a type error, which names `PassASignalOrGetterNotAnArray`: pass `laps` itself. If `signal(...)` or `computed(...)` is called directly in the `each` attribute, TypeScript types the item as `unknown`: keep it in a variable. If `by` or a row throws during an update, the error is rethrown and the list stays as it was.

- Keys must differ. Of the items with one key, only the first gets a row; the rest are left out, with no error. The only report is a warning through the [dommy logger](#development-warnings), when one is set: `defineDommyConfig({ useLogger: true, logger })`.
- Items are compared by `Object.is`, so an item changed in place does not count as changed: its row can move, but it keeps showing the old content until a binding in it reruns for another reason, such as a new `index()`. Give a changed item a new object.

A row is built once, so what it makes from the item while it is built, such as `track().tags.map(…)`, stays when the item of that key is replaced by a new object. Wrap that part in `Keyed`, or read the getter inside each binding:

```tsx
import { For, Keyed, signal } from '@reely/dommy';

interface Run {
  id: string;
  steps: readonly string[];
}

const runs = signal<readonly Run[]>([{ id: 'web', steps: ['lint', 'test'] }]);

const pipeline = (
  <ul>
    <For each={runs} by={(run) => run.id}>
      {(run) => (
        <li>
          <b>{() => run().id}</b>
          <Keyed value={run}>{(now) => now.steps.map((step) => <span>{step}</span>)}</Keyed>
        </li>
      )}
    </For>
  </ul>
);

runs.value = [{ id: 'web', steps: ['lint', 'test', 'deploy'] }]; // the same row, its steps built anew
```

`Keyed` returns a fragment, so it needs no wrapper element and the row's layout stays. It builds its part anew when the row gets another object (`Object.is`), and only that part; give it a field, `value={() => run().steps}`, to rebuild only when that field changes.

## Conditions

`Show` renders `children` while `when` is truthy and `fallback` otherwise. Each takes a plain child or a function:

- A plain child is cheap: it is built once, with the view around it, even if it is never shown. Hidden, it is only taken out of the document: the same nodes come back, with what was typed in them, and their bindings stay live until the view is disposed. Use it for content that depends on nothing `when` guards.
- A function is lazy: the branch is built each time it is shown and removed with its subscriptions and cleanups when it is hidden. Use it for a branch that needs the value of `when`, is costly, or must start anew.

A lone signal or getter counts as a function, so it is read once per show; for live text put it inside an element.

`when` takes a signal or a getter, as do `For`'s `each` and `Keyed`'s `value`. A plain value is a type error: `when={count.value === 0}` would never follow `count`, so write `when={() => count.value === 0}`. In plain JavaScript the value is rendered once, and a warning goes to the [dommy logger](#development-warnings).

```tsx
import { Show, signal } from '@reely/dommy';

const online = signal(navigator.onLine);
addEventListener('online', () => online.set(true));
addEventListener('offline', () => online.set(false));

const status = (
  <Show when={online} fallback={<p role='alert'>You are offline. Changes will sync when you are back.</p>}>
    <p>All changes saved</p>
  </Show>
);
```

A function passed as `children` receives a getter of `when`, narrowed to its truthy value, so the branch reads it without `?.`; it follows `when` while the branch is shown.

```tsx
import { Show, signal } from '@reely/dommy';

interface Try {
  attempt: { text: string };
}

const waiting = signal<Try | null>(null);

const card = <Show when={waiting}>{(current) => <p>Take: {() => current().attempt.text}</p>}</Show>;
```

`Show` keeps its branch while the truthiness stays. `Keyed` builds the branch anew, with new state, whenever the value changes: the notes on another contact, the card of another file.

```tsx
import { Keyed, signal } from '@reely/dommy';

const contact = signal('Maria Silva');

const notes = <Keyed value={contact}>{(name) => <textarea placeholder={`Notes on ${name}`} />}</Keyed>;

contact.value = 'Kenji Watanabe'; // a new, empty textarea
```

## Async

`Await` renders `fallback` while a promise is pending, then `children` with its value, or `catch` with the reason as an `Error`. `catch` is required, so a failure always has a view (JavaScript that leaves it out shows the error as text). A `children` that throws shows `catch` too; a throw from `catch` is reported as uncaught and leaves the place empty. `children` and `catch` are functions, built when they are shown and released when they are hidden; `fallback` takes a plain child too (`fallback="Loading…"`), built once and shown again on every reload, as in `Show`, unless `reload="keep"` keeps the last view up instead.

```tsx
import { Await } from '@reely/dommy';

interface Forecast {
  city: string;
  celsius: number;
  sky: string;
}

const loadForecast = (): Promise<Forecast> => fetch('/api/forecast?city=Lisbon').then((response) => response.json());

const today = (
  <Await promise={loadForecast()} fallback={() => <p>Checking the sky…</p>} catch={(error) => <p>{error.message}</p>}>
    {(forecast) => (
      <p>
        {forecast.city}: {forecast.celsius} °C, {forecast.sky}
      </p>
    )}
  </Await>
);
```

`promise` can also be a getter. The getter is tracked: when a signal it reads changes, it runs again and loads anew. Only the latest promise renders; the one it replaced is dropped, its result and its rejection alike, and so is everything that settles after the view is disposed.

```tsx
import { Await, signal } from '@reely/dommy';

const loadOrders = (page: number): Promise<string[]> =>
  fetch(`/api/orders?page=${page}`).then((response) => response.json());

const page = signal(1);

const orders = (
  <Await
    promise={() => loadOrders(page.value)}
    fallback={() => <p>Loading page {page}…</p>}
    catch={(error) => (
      <p>
        Page {page} did not load: {error.message}
      </p>
    )}
  >
    {(orderIds) => (
      <ul>
        {orderIds.map((id) => (
          <li>Order {id}</li>
        ))}
      </ul>
    )}
  </Await>
);

page.value = 2; // the fallback again, then page 2; a late answer for page 1 is dropped
```

By default a reload shows the fallback again. With `reload="keep"` the result, or the error, stays on screen until the new promise settles, so a table that refreshes does not blink; only the first load shows the fallback. `reload` is read once, when `Await` is built.

```tsx
import { Await, signal } from '@reely/dommy';

const loadScores = (round: number): Promise<number[]> =>
  fetch(`/api/scores?round=${round}`).then((response) => response.json());

const round = signal(1);

const scores = (
  <Await promise={() => loadScores(round.value)} reload='keep' fallback='Loading…' catch={(error) => error.message}>
    {(points) => <p>Best score: {Math.max(...points)}</p>}
  </Await>
);

round.value = 2; // round 1 stays up until round 2 comes
```

A dropped request still runs unless you cancel it. `onCleanup` in the getter runs before the next load and when the view is disposed, so abort there; the aborted rejection is dropped with the rest.

```tsx
import { Await, onCleanup, signal } from '@reely/dommy';

const query = signal('');

const search = (): Promise<string[]> => {
  const controller = new AbortController();
  onCleanup(() => controller.abort()); // register before any `await`
  return fetch(`/api/search?q=${encodeURIComponent(query.value)}`, { signal: controller.signal }).then((response) =>
    response.json()
  );
};

const results = (
  <Await promise={search} fallback={() => <p>Searching…</p>} catch={(error) => <p>{error.message}</p>}>
    {(names) => names.join(', ')}
  </Await>
);
```

`promise={loadForecast}` starts the load when the view renders. A getter that throws counts as a rejection. To retry, read a signal in the getter and change it. To wait for several promises under one fallback, give `Await` their `Promise.all`.

## Mount and clean up

`mount(parent, render)` appends a view and returns the function that removes it and releases every binding and effect created while rendering it. `onCleanup` adds your own release: a timer, an animation frame, an observer, an outside subscription.

```tsx
import { mount, onCleanup, signal } from '@reely/dommy';

const Clock = () => {
  const now = signal(new Date());
  const timer = setInterval(() => (now.value = new Date()), 1000);
  onCleanup(() => clearInterval(timer));
  return <time>{() => now.value.toLocaleTimeString()}</time>;
};

const unmount = mount(document.body, () => <Clock />);
unmount(); // the timer stops, the bindings are released, the view is gone
```

A row of `For` and a function branch of `Show`, `Keyed` or `Await` run their cleanups when they go away.

Bindings are released by their owner, not collected as garbage when their nodes leave the document. A node built outside any owner (at module level, or in an event handler and appended by hand) keeps its bindings as long as their signals live: build views inside `mount`, show nodes that come and go through `Show`, `Keyed`, `For` or `Await`, and build a node that must live at module level inside `withOwner(fn)`. There is no mount hook either: a component runs before its nodes are in the document. More on [releasing bindings and lifecycle hooks](https://reely-free-dom.netlify.app/dommy/docs/advanced).

## Errors

A view is built once, so an error thrown while it is built comes out of `mount`, which appends nothing and releases what it had subscribed. Later, a binding or an effect runs inside the write that triggers it, so its error is thrown by that write: `count.value = 2`, `set`, `update`, or the end of the `batch` around them. A write in an event handler throws in that handler, which the browser reports as uncaught.

There is no error boundary. `Show`, `Keyed` and `For` catch nothing:

| What throws                | What is left on screen                                                             |
| -------------------------- | ---------------------------------------------------------------------------------- |
| A binding                  | Its text or attribute as it was. It stays bound and runs again on the next change. |
| A branch of `Show`         | An empty place, until the truthiness of `when` changes.                            |
| A branch of `Keyed`        | An empty place, until the next value.                                              |
| `by` or a new row of `For` | The list as it was.                                                                |

The other bindings and effects of the same write still run; the first error is rethrown after them, and every later one is reported as uncaught. The [`@reely/signals`](https://www.npmjs.com/package/@reely/signals) README covers the rest: what an effect keeps after a throw, and how computeds behave.

Two components take a `catch` prop, the view shown for an error:

- [`Await`](#async): a rejected promise, or a `children` that throws.
- [`Router`](#router): a route that throws or fails to load, a path no route answers, and a page that throws while it is shown. What its bindings throw later goes to the write, as anywhere.

For React and Preact users: an effect that returns a function is a type error, since that cleanup would never run; register it with `onCleanup`:

```ts
import { effect, onCleanup, signal } from '@reely/dommy';

const channel = signal('pit-wall');

effect(() => {
  const socket = new WebSocket(`wss://race.example/${channel.value}`);
  onCleanup(() => socket.close()); // not `return () => socket.close()`
});
```

## Development warnings

dommy is silent by default. In development, give it a logger, and it warns about what it would otherwise skip silently: a repeated key in `For`, a bound child that is a node or a list of nodes, a prop it cannot set, and, with `warnUnowned`, [a binding nothing will release](#mount-and-clean-up). `npm i @reely/logger`, then once, before the first view:

```ts
import { defineDommyConfig } from '@reely/dommy';
import { scopedLogger } from '@reely/logger';

defineDommyConfig({ useLogger: true, logger: scopedLogger(), warnUnowned: true });
```

`warnUnowned` is off by default, since building a view at module level and mounting it later can be intentional.

## Testing a view

A test needs no browser and no helper library: mount the view on an element, write a signal, read the DOM. Bindings run synchronously, so there is nothing to await. `subscriberCount` of `@reely/signals/testing` counts the effects and computeds still reading a signal: after unmounting it is 0, or the view left something behind. The setup with Vitest and jsdom, and a test that counts the DOM writes: [Testing a view](https://reely-free-dom.netlify.app/dommy/docs/testing).

## SVG

SVG-only tags are created in the SVG namespace, in JSX and with factories (`svg`, `g`, `path`, `circle`, `text` and other common tags). Props are attributes under the names written in SVG, and bind like any prop.

```tsx
import { signal } from '@reely/dommy';

const goal = signal(0.4); // the share of today's steps goal

const ring = (
  <svg viewBox='0 0 36 36' className='goal'>
    <circle cx={18} cy={18} r={15.9} fill='none' stroke='#e5e7eb' stroke-width={3} />
    <circle
      cx={18}
      cy={18}
      r={15.9}
      fill='none'
      stroke='#16a34a'
      stroke-width={3}
      stroke-dasharray={() => `${goal.value * 100} 100`}
    />
  </svg>
);
```

`a`, `title`, `script` and `style` are HTML tags too, so they are always created as HTML elements, inside `<svg>` as well: JSX builds a child before its parent. An HTML `<title>` there names nothing and shows no tooltip. Name a whole drawing with `aria`, and give a shape its SVG `<title>` through `elementRef`:

```tsx
const titled =
  (text: string) =>
  (shape: SVGElement): void => {
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    title.textContent = text;
    shape.append(title);
  };

const standings = (
  <svg viewBox='0 0 36 36' aria={{ role: 'img', ariaLabel: 'Race standings' }}>
    <circle cx={18} cy={18} r={6} elementRef={titled('Comet leads')} />
  </svg>
);
```

## Security

Safe with data a user typed or a server sent:

- Text children and bound text: they become text nodes, so markup stays text. The exception is the content of `<script>`, which runs, and of `<style>`, which is applied: never put user data there.
- Attributes that hold plain text or a number: `title`, `alt`, `placeholder`, `value`, `className`, `data-*`, `aria`.
- A string under an `on*` name, in any casing: it is dropped, so it never becomes an inline handler. Only a function or a listener descriptor listens.
- `innerHTML` is not a prop (from JavaScript it sets an attribute the browser ignores), so there is no way to parse markup through props.

Not safe: dommy does no sanitising, and writes these as given.

- URLs: `href`, `src`, `action`, `formAction`, and the `data` of `<object>`. A `javascript:` URL runs on a click or a load. Check the protocol first:

```tsx
const safeHref = (url: string): string =>
  ['http:', 'https:', 'mailto:'].includes(new URL(url, location.href).protocol) ? url : '#';

const profile = { site: 'javascript:alert(document.cookie)' }; // as a user saved it
const link = <a href={safeHref(profile.site)}>Website</a>;
```

- `srcdoc`: a whole HTML document, scripts included, in the page's own origin unless the frame has a `sandbox`.
- `styles` values: user CSS can cover the page or load a remote image.
- A whole object spread into props (`<a {...fromServer}>`): it chooses the names as well, `href`, `srcdoc` and `styles` among them. Pick the fields you mean.

## Kit

Browser helpers live in [`@reely/dommy-kit`](https://www.npmjs.com/package/@reely/dommy-kit), and what they start stops with the render that created it: `media` follows a media query, `size` an element's box, `canvasFit` keeps a canvas sharp, `throttled` passes at most one change per interval, `debounced` waits until calls stop, `persisted` keeps a signal in storage, `listen` adds a typed listener, `hold` follows a pressed pointer, `later` delays a call, `flip` animates moved children. Its README has recipes: a debounce from `later`, and a storage that reports a failed save.

## State machines

A machine of [`@reely/state-machine`](https://github.com/JsPowWow/reely/tree/main/packages/state-machine#readme) has no signals of its own. To make a view follow it, copy its state into a signal on each `stateChanged` event. Create it while rendering, so `onCleanup` unsubscribes with the view:

```tsx
import { Keyed, onCleanup, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';

/** What `stateOf` needs of a machine; every machine of `@reely/state-machine` has it. */
interface Followed<State> {
  readonly state: State;
  on(event: 'stateChanged', listener: (change: { readonly to: State }) => void): () => void;
}

const stateOf = <State,>(machine: Followed<State>): Signal<State> => {
  const state = signal(machine.state);
  onCleanup(machine.on('stateChanged', ({ to }) => state.set(to)));
  return state;
};

type Playback = 'stopped' | 'playing' | 'paused';

const Player = ({ player }: { player: Followed<Playback> & { send(type: 'toggle'): unknown } }): Node => {
  const playback = stateOf(player);
  return (
    <section>
      <button onClick={() => player.send('toggle')}>{() => (playback() === 'playing' ? 'Pause' : 'Play')}</button>
      <Keyed value={playback}>{(now) => <span className={`badge ${now}`}>{now}</span>}</Keyed>
    </section>
  );
};
```

A transition to the same state leaves the signal as it is. For data the view shows from the machine's context, keep signals inside the context itself: actions write them, and the view reads them like any other signal.

## Router

`@reely/dommy/router` is a separate entry: an app without routes ships none of it. It puts [`@reely/router`](https://www.npmjs.com/package/@reely/router) in a component: `defineRoutes` turns path patterns into the app's routes, `Router` shows the page of the current URL and follows the site's links, back and forward without loading the document, `navigate` goes to a URL from code, `href` fills a pattern in for a link, `currentPath` gives bindings the path shown, and `currentQuery` its query. Its README covers the router in full.

```tsx
import { mount } from '@reely/dommy';
import { currentPath, defineRoutes, href, navigate, Router } from '@reely/dommy/router';

const routes = defineRoutes({
  '/': () => () => <h1>Inbox</h1>,
  '/messages/:id':
    ({ id }) =>
    () => <h1>Message {id}</h1>,
  '/*rest':
    ({ rest }) =>
    () => <h1>No page at /{rest}</h1>,
});

mount(document.body, () => <Router routes={routes} catch={(error) => <p role='alert'>{error.message}</p>} />);

const MessageLink = ({ id }: { id: string }): Node => (
  <a
    href={href('/messages/:id', { id })}
    aria={{ ariaCurrent: () => (currentPath() === href('/messages/:id', { id }) ? 'page' : null) }}
  >
    Message {id}
  </a>
);

mount(document.querySelector('nav') ?? document.body, () => <MessageLink id='42' />);
navigate(href('/messages/:id', { id: '42' }));
```

- A route answers with a page, a component without props. `:id` takes one segment and `*rest` the rest of the path; the params reach the route decoded and typed from the pattern.
- Routes are tried in order; one that answers `undefined` passes the path to the next.
- A route may answer with a promise of its page, so a page behind `import()` ships in its own chunk: `'/settings': () => import('./settings.page').then(({ SettingsPage }) => SettingsPage)`.
- The page shown stays until the next one has loaded, and only the latest move (a link click, back, forward or `navigate`) counts. A new page starts at the top, or at the place its URL names, with focus on its heading; back, forward and a reload return to where the reader had scrolled, and focus what is in view when the heading is not.
- `catch` is required, as on `Await`: a page that fails to load or to render, and a path no route answers, still have a view.
- A route's pattern is its name: `href` fills it in, typed from it, and a plain `<a href>` is all a link needs, since the router takes over every link of the site.
- A route gets the query after its params, `(params, query)`; a new query (`?sort=price`) shows the page again, a new `#place` only scrolls to it.
- `navigate(to, { replace: true })` takes the place of the current history entry, as a redirect does.
- `keep={['lang']}` names the query params that are settings, not pages: routes never see them, every move keeps them in the address, and switching one (`navigate(sameUrlWithNewLang, { replace: true })`) shows no new page, so the reader's language or currency stays as they move and a copied link opens the same way. A page reads such a param with `currentQuery()` (`history.query()` for a `history` of your own), so a search box whose `q` is kept keeps its focus while the reader types.
- With `const help = memoryHistory('/help')`, `history={help}` gives a widget pages of its own without touching the address bar. `followLinks(widget, help.navigate)` hands it the widget's links, `help.path()` is the path it shows and `help.loading()` says whether its next page is loading.
- `readerMoved={() => moved}` is for a prerendered or server-rendered page, which is read before the app starts: a reader who has moved by then is not scrolled to the `#place`. The record has to start in the page itself, as [`@reely/router` shows](https://www.npmjs.com/package/@reely/router#a-page-read-before-the-router-starts).
- `pageLoading()` says, anywhere in the app, whether the browser's router is loading the next page: `<progress hidden={() => !pageLoading()} />` in the header.

## Advanced topics

How effects run, what releases memory, [limitations and pitfalls](https://reely-free-dom.netlify.app/dommy/docs/advanced#limitations), and recipes (a widget inside another page, a canvas game loop, saving) are on the docs site, with live demos: [Advanced topics](https://reely-free-dom.netlify.app/dommy/docs/advanced).

- Conditional bindings: a binding depends on what its last run read.
- DOM attributes vs. properties.
- Why a signal cannot hold a DOM node.
- Signal granularity, and the scope of DOM updates.
- Derived state: one effect writing several signals, delayed writes. A stream of every value (`for await`) is not provided: an effect already sees every change, synchronously.
- Effects that write what they read.
- Releasing bindings.
- Lifecycle hooks.

## Changelog

Every version is tagged [`release/@reely/dommy/<version>`](https://github.com/JsPowWow/reely/tags); what went into it is in the
[commits of this package](https://github.com/JsPowWow/reely/commits/main/packages/dommy).

## License

MIT

## Credits

- The signals and their credits: [`@reely/signals`](https://www.npmjs.com/package/@reely/signals).
