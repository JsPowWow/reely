# @reely/dommy

Real DOM from tag factories and JSX, bound to signals. There is no virtual DOM and no re-render: a component runs once, and a signal updates exactly the one text node or attribute bound to it.

```tsx
import { mount, signal } from '@reely/dommy';

const message = signal('');

mount(document.body, () => (
  <label>
    <textarea maxLength={280} onInput={(event) => message.set(event.currentTarget.value)} />
    <output>{() => 280 - message.value.length}</output> characters left
  </label>
));
```

Each keystroke changes the text of one text node inside `<output>`; nothing else in the page is touched.

## Install

```sh
npm i @reely/dommy
```

It has no third-party dependencies, only packages from the same repo: `@reely/basics` (small helpers), `@reely/router` (behind `@reely/dommy/router`) and, as a peer that npm installs with it, `@reely/signals`, so an app holds one signal graph. It ships ES modules with TypeScript types.

It runs in browsers with `AbortSignal.any`, which it uses to release listeners: Chrome and Edge 116+, Firefox 124+, Safari 17.4+ (Baseline 2024), and in Node 22+.

### JSX setup

`tsconfig.json`:

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "@reely/dommy"
  }
}
```

esbuild: `--jsx=automatic --jsx-import-source=@reely/dommy`. Vite takes the same two options from `tsconfig.json`.

### Development warnings

dommy is silent by default. In development, give it a logger, and it warns of what it would pass over: a repeated key in `For`, a bound child that is a node, a prop it cannot set, and, with `warnUnowned`, [a binding nothing will release](#releasing-bindings). `npm i @reely/logger`, then once, before the first view:

```ts
import { defineDommyConfig } from '@reely/dommy';
import { scopedLogger } from '@reely/logger';

defineDommyConfig({ useLogger: true, logger: scopedLogger(), warnUnowned: true });
```

## Elements

Every HTML tag is a factory that returns a real element: props first, children after. JSX compiles to the same calls.

```tsx
import { a, li, ul } from '@reely/dommy';

const links = ul({ className: 'links' }, li(null, a({ href: '/docs' }, 'Docs')));
const same = (
  <ul className="links">
    <li>
      <a href="/docs">Docs</a>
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

- Props are DOM property names: `className`, `htmlFor`, `tabIndex`, and lowercase where the DOM has them so: `autocomplete`, `autofocus`. `value`, `checked` and other live state, and their defaults (`defaultValue`, `defaultChecked`), are set as properties, after the children, so `<select value="b">` selects its option `b`; attributes go before them.
- `list` and `form`, which the DOM types as elements, take an id: `<input list="cities" />`.
- `styles={{ marginTop: '1rem', '--accent': 'red' }}` sets inline styles, custom properties included.
- `aria={{ role: 'status', ariaLabel: 'Cart total' }}` sets `role` and `aria-*` attributes. A true/false state, such as `ariaPressed` or `ariaExpanded`, also takes a boolean: `ariaPressed: on` renders `aria-pressed="true"` or `"false"`.
- Handler props take a function, named the DOM way (`onkeydown`) or in camelCase with every word capitalised, as in React (`onKeyDown`, `onPointerMove`; `dblclick` is `onDblClick`). The event and `event.currentTarget` are typed by the element. For listener options, pass `{ handleEvent, once, capture, passive, signal }` instead of the function, and an array for several listeners. A string is never rendered as an inline handler. `on:` before a name listens to exactly that event, its case and dashes kept ([Custom elements and events](#custom-elements-and-events)).
- `elementRef` gets the element: an object from `createObjectReference()` of `@reely/basics`, or a function `(element) => void`.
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

- The props are the class's writable string, number and boolean properties. As on any element, a string or a number is set as the attribute of that name (which HTML lowercases), so the element observes it; a boolean the element has a property for is set as that property; an object goes through `elementRef`.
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

document.body.append(<Link href="/inbox"><Unread /></Link>);
```

A component is a plain function, so it can be called as one: `mount(el, () => Card({ file }))` is `<Card file={file} />`; `createElement(Card)` needs props only when `Card` has a required one. A component that wraps an element types its props with `MaybeReactive<T>` (a value, or a signal or getter of it), `DOMElementStyles` and `DOMElementAria`, and fits the `Component` type.

A fragment, whether from such a component, `<>…</>`, `Show`, `Keyed`, `Await` or `For`, empties into its parent on `append`, so place it once. To move or remove it later, keep it inside an element, or render it with `mount`.

## Signals

The signals are [`@reely/signals`](https://www.npmjs.com/package/@reely/signals), re-exported; its README tells about owners and the testing entry.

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

A signal, or any function, in a child or a prop (other than `on*`) is bound: when the signals it reads change, dommy writes the new value to that one node or attribute.

```tsx
import { signal } from '@reely/dommy';

const uploaded = signal(0); // percent

const progress = (
  <progress value={uploaded} max={100} className={() => (uploaded.value === 100 ? 'done' : 'uploading')}>
    {() => `${uploaded.value}%`}
  </progress>
);
```

A function child renders text; to switch between nodes, use `Show` or `Keyed`. To toggle one class among static ones, bind the whole `className`: `className={() => (flash.value ? 'cell flash' : 'cell')}`, still one attribute write per change. A bound `null` or `undefined` removes the attribute, and clears live state and its defaults: an empty `value` or `defaultValue`, `checked` false; every boolean prop (`hidden`, `disabled`, `autoplay`, `noValidate`) takes `true` and `false`, set through the element's property, or as an attribute present or absent where the element has no such property.

## Coming from React or Solid

| There | In dommy |
| --- | --- |
| A component runs again (React) | It runs once. `{count}` and `{() => count.value * 2}` stay bound; `{count.value}` is read once |
| `useState`, `createSignal` | `signal` |
| `useMemo`, `createMemo` | `computed` |
| An effect returns its cleanup (React) | `onCleanup` inside `effect`; what an effect returns is [ignored](#errors) |
| A ref or a JSX variable typed as its element | A JSX tag is a `Node`: take the element from [its factory or `elementRef`](#elements) |
| `class`, `for`, `classList` | `className`, `htmlFor`, a bound `className` |
| `style={{ color: 'red' }}` | `styles={{ color: 'red' }}`, an object only |
| `ref` | `elementRef` |
| `strokeWidth` on SVG | `stroke-width`, as SVG writes it |
| `onChange` on each keystroke (React) | `onInput`; `onChange` is the DOM's `change`, and compiles |
| `onDoubleClick` | `onDblClick` |
| `autoFocus`, `autoComplete` | `autofocus`, `autocomplete` |
| `dangerouslySetInnerHTML`, `innerHTML` | No prop: children are the content, `elementRef` reaches the element |
| `items.map(…)` with `key` | [`<For each={items} by={…}>`](#lists); `key` is ignored |
| `when={count > 0}` (Solid) | `when={() => count.value > 0}`: a signal or a getter, not a boolean |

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

`track()` and `index()` follow later updates of that key. `each` is a list that changes: a signal or `computed` kept in a variable, or a getter (`each={() => race.value.laps}`). A list that never changes is a `.map()`. Written in place inside JSX, `signal(...)` or `computed(...)` leaves the item `unknown`, a limit of TypeScript. If `by` or a row throws during an update, the error is rethrown and the list stays as it was.

- Keys must differ. Of the items with one key, only the first gets a row; the rest are left out, with no error. The only report is a warning through the [dommy logger](#releasing-bindings), when one is set: `defineDommyConfig({ useLogger: true, logger })`.
- Items are compared by `Object.is`, so an item changed in place is not a change: its row can move, but it keeps showing what it showed (until a binding in it runs again for another signal, `index()` included). Give a changed item a new object.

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

```tsx
import { Show, signal } from '@reely/dommy';

const online = signal(navigator.onLine);
addEventListener('online', () => online.set(true));
addEventListener('offline', () => online.set(false));

const status = (
  <Show when={online} fallback={<p role="alert">You are offline. Changes will sync when you are back.</p>}>
    <p>All changes saved</p>
  </Show>
);
```

A function `children` gets `when` back as a getter narrowed to its truthy value, so the branch reads it without `?.`; it follows `when` while the branch is shown.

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

`Await` renders `fallback` while a promise is pending, then `children` with its value, or `catch` with the reason as an `Error`. `catch` is required, so a failure always has a view (JavaScript that leaves it out shows the error as text). A `children` that throws shows `catch` too; a throw from `catch` is reported as uncaught and leaves the place empty. Each branch is a function, built when it is shown and released when it is hidden.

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

`promise` can also be a getter, and that makes a resource: the getter is tracked, so a change of a signal it reads loads again. Only the latest promise renders; the one it replaced is dropped, its result and its rejection alike, and so is everything that settles after the view is disposed.

```tsx
import { Await, signal } from '@reely/dommy';

const loadOrders = (page: number): Promise<string[]> =>
  fetch(`/api/orders?page=${page}`).then((response) => response.json());

const page = signal(1);

const orders = (
  <Await
    promise={() => loadOrders(page.value)}
    fallback={() => <p>Loading page {page}…</p>}
    catch={(error) => <p>Page {page} did not load: {error.message}</p>}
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

`promise={loadForecast}` starts the load when the view renders. A getter that throws counts as a rejection (`Await` calls it through `Promise.try`, in every browser since 2025). To retry, read a signal in the getter and change it. To wait for several promises under one fallback, give `Await` their `Promise.all`.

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

## Errors

A view is built once, so what throws while it is built is thrown by `mount`, which appends nothing and releases what it had subscribed. Later, a binding or an effect runs inside the write that triggers it, so what it throws is thrown by that write: `count.value = 2`, `set`, `update`, or the end of the `batch` around them. A write in an event handler throws in that handler, which the browser reports as uncaught.

There is no error boundary. `Show`, `Keyed` and `For` catch nothing:

| What throws | What is left on screen |
| --- | --- |
| A binding | Its text or attribute as it was. It stays bound and runs again on the next change. |
| A branch of `Show` | An empty place, until the truthiness of `when` changes. |
| A branch of `Keyed` | An empty place, until the next value. |
| `by` or a new row of `For` | The list as it was. |

The other bindings and effects of the same write still run, and the first error is rethrown after them. [`@reely/signals`](https://www.npmjs.com/package/@reely/signals) tells the rest: what an effect keeps after a throw, and computeds.

Two places take a view for an error, `catch`:

- [`Await`](#async): a rejected promise, or a `children` that throws.
- [`Router`](#router): a route that throws or fails to load, a path no route answers, and a page that throws while it is shown. What its bindings throw later goes to the write, as anywhere.

For React and Preact users: an effect returns no cleanup. What it returns is ignored, and TypeScript does not object; register the cleanup with `onCleanup`:

```ts
import { effect, onCleanup, signal } from '@reely/dommy';

const channel = signal('pit-wall');

effect(() => {
  const socket = new WebSocket(`wss://race.example/${channel.value}`);
  onCleanup(() => socket.close()); // not `return () => socket.close()`
});
```

## Testing a view

A test needs no browser and no helper library: mount the view on an element, write a signal, read the DOM. Bindings run synchronously, so there is nothing to await. With [Vitest](https://vitest.dev) and jsdom (`npm i -D vitest jsdom`), and the two [JSX options](#jsx-setup) of the app:

```js
// vitest.config.js
export default {
  test: { environment: 'jsdom' },
};
```

```tsx
import { mount, signal } from '@reely/dommy';
import type { Signal } from '@reely/dommy';
import { subscriberCount } from '@reely/signals/testing';
import { expect, it } from 'vitest';

const TicketTotal = ({ tickets }: { tickets: Signal<number> }): Node => (
  <p>
    Tickets: {tickets}, total €{() => tickets.value * 12}
  </p>
);

/** The DOM writes `change` makes under `root`. */
const writesOf = (root: Node, change: () => void): MutationRecord[] => {
  const observer = new MutationObserver(() => undefined);
  observer.observe(root, { subtree: true, childList: true, attributes: true, characterData: true });
  change();
  const records = observer.takeRecords();
  observer.disconnect();
  return records;
};

it('rewrites the two texts that changed, and releases its signal when it goes', () => {
  const tickets = signal(1);
  const host = document.createElement('div');
  const dispose = mount(host, () => <TicketTotal tickets={tickets} />);

  const writes = writesOf(host, () => (tickets.value = 2));

  expect(host.textContent).toBe('Tickets: 2, total €24');
  expect(writes.map((write) => write.type)).toEqual(['characterData', 'characterData']);
  expect(subscriberCount(tickets)).toBe(2);
  dispose();
  expect(subscriberCount(tickets)).toBe(0);
});
```

`subscriberCount` says who still reads a signal: after `dispose()` it is 0, or the view left something behind.

## SVG

SVG-only tags are created in the SVG namespace, in JSX and with factories (`svg`, `g`, `path`, `circle`, `text` and other common tags). Props are attributes under the names written in SVG, and bind like any prop.

```tsx
import { signal } from '@reely/dommy';

const goal = signal(0.4); // the share of today's steps goal

const ring = (
  <svg viewBox="0 0 36 36" className="goal">
    <circle cx={18} cy={18} r={15.9} fill="none" stroke="#e5e7eb" stroke-width={3} />
    <circle cx={18} cy={18} r={15.9} fill="none" stroke="#16a34a" stroke-width={3} stroke-dasharray={() => `${goal.value * 100} 100`} />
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
  <svg viewBox="0 0 36 36" aria={{ role: 'img', ariaLabel: 'Race standings' }}>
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

Helpers for the browser, each stopping with the render that created it, live in [`@reely/dommy-kit`](https://www.npmjs.com/package/@reely/dommy-kit): `media` follows a media query, `size` an element's box, `throttled` passes at most one change per interval, `persisted` keeps a signal in storage, `listen` adds a typed listener, `later` delays a call, `flip` animates moved children. Its README has recipes: a debounce from `later`, and a storage that reports a failed save.

## State machines

A machine of [`@reely/state-machine`](../state-machine/README.md) has no signals of its own; a signal that follows its `stateChanged` makes the view follow it. Create it while rendering, so `onCleanup` unsubscribes with the view:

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

A transition to the same state leaves the signal as it is. What the view shows of the context is best kept in signals inside the context itself: actions write them, and the view reads them as any other signal.

## Advanced topics

The questions that come up once the basics work. Each answer is checked in `src/lib/advanced.topics.spec.tsx`.

### DOM attributes vs. properties

Live state (`value`, `checked`, `selected`, `indeterminate`, `muted`) is set as a property, so a form shows it and a bound change is not lost to a user edit. So are the defaults a form reset returns to (`defaultValue`, `defaultChecked`, `defaultSelected`, `defaultMuted`). A boolean goes through the element's property of that name (`autoplay`, `noValidate`). Everything else is an attribute (`className` → `class`, `htmlFor` → `for`), a read-only `list` included. Props take no property that is no attribute: not `textContent` or `innerHTML` (children are the content), not `scrollTop` or a read-only one such as `tagName`. A property that has no attribute and takes an object goes through `elementRef`, which gets the element before its props:

```tsx
const stream = await navigator.mediaDevices.getUserMedia({ video: true });

const camera = <video autoplay elementRef={(video) => (video.srcObject = stream)} />;
```

### Why can't a signal hold a DOM node?

A bound child is text: `{name}` writes `name.value` into one text node. TypeScript rejects a signal of nodes as a child; from JavaScript the node renders as `[object HTMLElement]` and the dommy logger reports it. To switch nodes, use `Show` (by truthiness) or `Keyed` (by value); each place gets nodes of its own.

```tsx
import { Show, signal } from '@reely/dommy';

const onSale = signal(false);

const price = (
  <p>
    Price:{' '}
    <Show when={onSale} fallback={() => '€40'}>
      {() => <mark>€32 on sale</mark>}
    </Show>
  </p>
);
```

### Signal granularity

A binding runs again when any signal it read changes, so a signal of a whole object rewrites every binding that reads any of its fields. Prefer a signal per field that changes on its own. When the object stays one signal, read a field through a `computed`: it passes a change on only when its result differs.

```ts
import { computed, signal } from '@reely/dommy';

const profile = signal({ name: 'Maria Silva', avatarUrl: '/avatars/maria.png' });
const name = computed(() => profile.value.name); // a new avatar does not reach name bindings
```

### The scope of DOM updates

Typing into a field does not rebuild the paragraph that shows it: a function child renders text only, and `Show` keeps its branch while the truthiness of `when` stays, so typing a code rewrites only the text node bound to it:

```tsx
import { Show, signal } from '@reely/dommy';

const coupon = signal('');

const hint = (
  <Show when={() => coupon.value.trim() !== ''} fallback={() => <p>Have a coupon? Enter it above.</p>}>
    {() => (
      <p>
        <b>{coupon}</b> will be applied at checkout
      </p>
    )}
  </Show>
);
```

### Conditional bindings

A binding, `computed` or `effect` depends on the signals its last run read. `` () => (delivery.value === 'pickup' ? 'Free' : `€${shipping.value}`) `` does not run for `shipping` while the delivery is `pickup`, and runs for it again once it is not.

### Advanced state derivation

An effect can write several signals from one source, and a timer released by `onCleanup` delays one; [`@reely/dommy-kit`](https://www.npmjs.com/package/@reely/dommy-kit) covers the timed derivations in one call each (`later`, `throttled`, `persisted`):

```ts
import { effect, onCleanup, signal } from '@reely/dommy';

const email = signal('maria.silva@example.com');
const user = signal('');
const domain = signal('');
const saved = signal('');

effect(() => {
  [user.value = '', domain.value = ''] = email.value.split('@');
});
effect(() => {
  const address = email.value;
  const timer = setTimeout(() => (saved.value = address), 1000); // saves a second after typing stops
  onCleanup(() => clearTimeout(timer)); // the next change cancels the pending save
});
```

A stream of every value (`for await`) is not provided: an effect already sees every change, synchronously.

### Self-referencing in effects

A run of an effect does not hear what it writes itself: the write does not run the effect again, so an effect that writes a signal it reads settles instead of looping. A later write from outside is heard again, so an effect that clamps `volume` to 100 clamps every later write too. To count without following the count, write it with `update`, which reads it untracked:

```ts
import { effect, signal } from '@reely/dommy';

const playing = signal(false);
const plays = signal(0);

effect(() => {
  if (playing.value) plays.update((n) => n + 1); // resetting `plays` does not re-run it
});
```

To read a signal without depending on it, use `untracked` or `.peek()`. Two effects that each write what the other reads would run forever; after 100 waves of writes the flush stops and throws a cycle error instead of hanging the page.

### Releasing bindings

reely has no garbage collection of bindings, so nothing is dropped behind your back: a view keeps its bindings while it is built, before it is connected, and across an `await`. They are released by the owner instead: `mount` returns the dispose, and a row of `For` or a function branch of `Show`, `Keyed` or `Await` releases what was created in it (computeds and effects included) when it goes away.

The cost is the other side: a node built outside any owner (at module level, or in an event handler and appended by hand) keeps its bindings as long as their signals live. Build views inside `mount`, and show nodes that come and go through `Show`, `Keyed`, `For` or `Await`; a node that must live at module level goes under `withOwner(fn)`, whose dispose releases it.

To find such a node, turn on `warnUnowned` of the [development warnings](#development-warnings): dommy then warns of the first binding made outside any owner. It is off by default, since a view built at module level and mounted later is a fair case. A node made in an event handler goes under an owner with `mount`, whose dispose takes it out and releases it:

```tsx
import { mount, signal } from '@reely/dommy';

const unread = signal(3);
const list = document.createElement('ul');

document.querySelector('button')?.addEventListener('click', () => {
  // `list.append(<li>{unread}</li>)` would warn: nothing would ever release that binding
  const remove = mount(list, () => <li>Inbox ({unread})</li>);
  setTimeout(remove, 5000);
});
```

### Lifecycle hooks

A component runs once and returns its nodes before they are in the document; there is no mount hook. What must run once the view is connected, such as focusing a field or measuring a node, goes in a timer: it runs after the render that called it, and `onCleanup` cancels it if the view is disposed first (`later(0, fn)` of `@reely/dommy-kit` does both). The cleanup side is `onCleanup`, which runs when the owner lets the view go; a node that leaves the document some other way (moved by hand, or by outside code) is not noticed, and only a custom element's `disconnectedCallback` sees that. Effects run synchronously, so a signal written in a component is seen at once, not in a later cycle.

```tsx
import { input, onCleanup } from '@reely/dommy';

const Search = (): Node => {
  const field = input({ type: 'search' }); // a factory gives the element type; a JSX tag is a `Node`
  const timer = setTimeout(() => field.focus());
  onCleanup(() => clearTimeout(timer));
  return field;
};
```

## Router

`@reely/dommy/router` is a separate entry: an app without routes ships none of it. It puts [`@reely/router`](https://www.npmjs.com/package/@reely/router) in a component: `defineRoutes` turns path patterns into the app's routes, `Router` shows the page of the current URL and follows the site's links, back and forward without loading the document, `navigate` moves from code, `href` fills a pattern in for a link, and `currentPath` tells bindings the path shown. The rest of the router (a router inside part of the page, the loading state) is in its README.

```tsx
import { mount } from '@reely/dommy';
import { currentPath, defineRoutes, href, navigate, Router } from '@reely/dommy/router';

const routes = defineRoutes({
  '/': () => () => <h1>Inbox</h1>,
  '/messages/:id':
    ({ id }) =>
    () =>
      <h1>Message {id}</h1>,
  '/*rest':
    ({ rest }) =>
    () =>
      <h1>No page at /{rest}</h1>,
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
- The page shown stays until the next one has loaded, and only the latest move counts. A new page starts at the top, or at the place its URL names, with focus on its heading; back, forward and a reload return to where the reader had scrolled.
- `catch` is required, as on `Await`: a page that fails to load or to render, and a path no route answers, still have a view.
- A route's pattern is its name: `href` fills it in, typed from it, and a plain `<a href>` is all a link needs, since the router takes over every link of the site.
- A route gets the query after its params, `(params, query)`; a new query (`?sort=price`) shows the page again, a new `#place` only scrolls to it.
- `navigate(to, { replace: true })` takes the place of the current history entry: a redirect from a guard.
- `keep={['lang']}` names the query params that are settings, not pages: routes never see them, every move keeps them in the address, and switching one (`navigate(sameUrlWithNewLang, { replace: true })`) shows no new page, so the reader's language or currency stays as they move and a copied link opens the same way.
- `history={memoryHistory('/help')}` gives a widget pages of its own without touching the address bar; `followLinks(widget, history.navigate)` hands it the widget's links, `history.path()` is the path it shows and `history.loading()` says its next page is loading.
- `pageLoading()` says the next page is loading, from anywhere in the app: `<progress hidden={() => !pageLoading()} />` in the header; the page shown stays until it has loaded.

## Changelog

Every version is tagged [`release/@reely/dommy/<version>`](https://github.com/JsPowWow/reely/tags); what went into it is in the
[commits of this package](https://github.com/JsPowWow/reely/commits/main/packages/dommy).

## License

MIT

## Credits

- The signals and their credits: [`@reely/signals`](https://www.npmjs.com/package/@reely/signals).
