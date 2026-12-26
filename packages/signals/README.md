# @reely/signals

[Live docs](https://reely-free-dom.netlify.app/signals)

Signals, computed values and effects, with owners that release what a piece of work subscribed. Typed, tree-shakeable, no DOM. [`@reely/dommy`](https://www.npmjs.com/package/@reely/dommy) binds them to the DOM and re-exports them.

```sh
npm i @reely/signals
```

## Signals

```ts
import { batch, computed, effect, signal, untracked } from '@reely/signals';

const tickets = signal(1);
const total = computed(() => tickets.value * 12.5); // euros

effect(() => console.log(`Pay €${total.value}`)); // runs now, then after every change
batch(() => {
  tickets.value += 1; // effects run once, when the batch ends
  tickets.value += 1;
});
untracked(() => tickets.value); // reads without subscribing; same as `tickets.peek()`
effect(() => console.log(`${tickets} tickets`)); // `${tickets}`, `+tickets`, `JSON.stringify` read like `.value`, as in Preact

// the style of Angular works as well: a signal and a computed are functions
tickets(); // reads, as `tickets.value` does
tickets.set(4); // writes, as `tickets.value = 4` does
tickets.update((n) => n + 1); // writes from the value, read without subscribing
total(); // a computed reads the same way
```

Pick the style you like; the two mix freely. The type `ReactiveValue<T>` covers anything read by calling it: a signal, a computed or a getter that reads them.

An effect runs synchronously, during the write that changes what it reads. A computed recomputes only when it is read after a change. A write of an equal value (`Object.is`, or the `equals` you pass) changes nothing. A signal holds any value, a function included: `set` and `.value =` store a function as it is, and `update` calls only the function you pass to it.

## When effects run

- `effect` runs its function at once, a `batch` around it included. After that it runs when a signal it read in its last run changes, or a `computed` it read comes to a new result.
- A write runs the effects it triggers before it returns. Inside a `batch` they run when the outermost one ends, each once, with the final values. A batch that leaves a signal at its old value reruns nothing that read it before the batch.
- Effects run in the order they subscribed to what was written; after a batch, in the order of its writes. The readers of a `computed` run together, at the computed's place in that order. For effects that read a signal directly from their first run, this is the order of creation; an effect that stops reading it and reads it again goes to the back.
- What an effect writes does not run other effects in the middle of its run. They run after it, behind those already waiting, and one already waiting runs once, with the latest values.

### What a run writes itself

An effect or computed is not rerun by its own writes, `untracked` ones included, so one that writes what it reads does not loop. Writes from outside still rerun it: an effect that clamps `laps` to 10 also clamps a later 30.

It is one step per write from outside, not a loop:

```ts
import { effect, signal } from '@reely/signals';

const x = signal(0);
effect(() => {
  if (x.value < 10) x.value++;
});
x.peek(); // 1, not 10: the run does not hear its own write
x.value = 5; // the effect runs once: 6
```

The same holds through a `computed`. The effect below read 10, wrote what `d` derives from, and is left with the 10 it saw: `d` is 20, and the effect runs again at the next write from outside, not before.

```ts
import { computed, effect, signal, subscribe } from '@reely/signals';

const a = signal(1);
const d = computed(() => a.value * 10);

effect(() => {
  console.log(d.value); // 10, once
  a.value = 2;
});
d.value; // 20

// to be called again for its own writes, subscribe: the callback hears them
const b = signal(1);
const tenfold = computed(() => b.value * 10);
subscribe(tenfold, (value) => {
  console.log(value); // 10, then 20
  b.value = 2;
});
```

Often what you want is a `computed`: derive the value instead of writing it back.

### Cycles

Effects that keep writing each other's signals are a bug in the app. After 100 rounds the write (or `batch`, or `effect` call) that started them throws `a cycle of effects`. Nothing is rolled back:

- signals keep the last values written, so signals that the effects keep in step may now disagree;
- the runs still waiting are dropped, those of effects outside the cycle too: what they show is stale until what they read changes again;
- the effects stay subscribed, so the next write to the cycle starts it again. An `effect` call that throws this way returns no `dispose`: create such effects under an owner.

Do not catch it and carry on: break the cycle. A `computed` that reads itself throws `a cycle of computeds` when it is read.

```ts
import { signal } from '@reely/signals';

const garage = { cars: ['Volvo'] };
const state = signal(garage, { equals: false }); // changed in place: every write notifies
garage.cars.push('Saab');
state.value = garage;

const standings = signal({ leader: 'Ada', lap: 3 }, { equals: (previous, next) => previous.leader === next.leader });
standings.value = { leader: 'Ada', lap: 4 }; // the same leader: nothing is notified, the value stays
```

`equals` decides whether the signal notifies. What derives from it compares its own result by `Object.is`: a `computed` that returns the same object notifies nothing, so derive the part that changes (`() => state.value.cars.length`).

## Owners

An owner holds what a piece of work must release: the effects created under it, `onCleanup` callbacks and nested owners. Disposing it releases all of them, the last registered first; if some cleanups throw, the rest still run, the first error is rethrown and every later one is reported as uncaught. If `fn` itself throws, its error is the one rethrown, and every cleanup error is reported. `withOwner(fn)` runs `fn` under a new owner and passes it `dispose`.

```ts
import { effect, onCleanup, signal, withOwner } from '@reely/signals';

const lap = signal(1);

const stopRace = withOwner((dispose) => {
  effect(() => console.log(`lap ${lap.value}`));
  const timer = setInterval(() => lap.update((n) => n + 1), 60_000);
  onCleanup(() => clearInterval(timer));
  return dispose;
});

stopRace(); // the effect unsubscribes and the timer stops
```

Each run of an effect has its own owner: `onCleanup` inside it runs before the next run and when the effect is disposed, and the effects it created go with it. `getOwner()` returns the current owner, so that code running later can pass it to `withOwner(fn, owner)`; that is the only use of an owner object. A disposed owner holds nothing: what is registered with it later is released at once (an `onCleanup` callback runs immediately, an effect never runs). Outside any owner, `onCleanup` is held by nothing and never runs, and an effect lives until its own `dispose`.

```ts
import { effect, onCleanup, signal } from '@reely/signals';

const draft = signal('');
const typing = signal(false); // shows "typing…" to the other side of a chat

effect(() => {
  if (draft.value === '') return;
  typing.value = true;
  const timer = setTimeout(() => (typing.value = false), 2000);
  onCleanup(() => clearTimeout(timer)); // the next keystroke, or dispose, cancels it
});
```

`subscribe(read, cb)` is an effect that calls `cb` with the value and the previous one (`undefined` the first time), now and after every change, until its owner is disposed or the returned function is called. `cb` runs untracked. Unlike an effect, it is called again for its own writes, so a view that writes the signal it shows stays up to date.

```ts
import { signal, subscribe } from '@reely/signals';

const laps = signal(3);
const stop = subscribe(laps, (value, before) => console.log(`${value} laps to go, was ${before}`));
laps.value = 2; // "2 laps to go, was 3"
stop();
```

## Errors

An effect runs inside the write that triggers it, so its error is thrown by that write: `lap.value = 2`, `set`, `update`, or the end of the `batch` around them.

```ts
import { effect, signal } from '@reely/signals';

const speed = signal(80);

effect(() => {
  if (speed.value > 300) throw new RangeError(`no car does ${speed.value} km/h`);
});

try {
  speed.value = 900; // the signal holds 900: a write is not undone
} catch (error) {
  console.warn(error);
}
speed.value = 120; // the effect runs again
```

After a throw:

- The other effects of that write still run. The first error is rethrown once all have run; every later one is reported as uncaught, through `reportError`. When the function given to `batch` threw, its error is the one rethrown.
- The effect stays subscribed to what that run had read before it threw, and runs again when one of those values changes. What the run had registered (`onCleanup`, effects) is released at once.
- An effect whose first run throws is disposed, and `withOwner(fn)` releases all it holds when `fn` throws.
- A `computed` rethrows what it threw on every read, until something it read changes.

For React and Preact users: an effect that returns a function is a type error, since that cleanup would never run. Register it with `onCleanup`.

## Testing

`subscriberCount` of `@reely/signals/testing` counts the effects and computeds still reading a signal, so a test can check that `dispose` released everything:

```ts
import { effect, signal, withOwner } from '@reely/signals';
import { subscriberCount } from '@reely/signals/testing';

const lap = signal(1);
const stopRace = withOwner((dispose) => {
  effect(() => console.log(`lap ${lap.value}`));
  return dispose;
});

stopRace();
console.assert(subscriberCount(lap) === 0);
```

## Changelog

Every version is tagged [`release/@reely/signals/<version>`](https://github.com/JsPowWow/reely/tags); what went into it is in the
[commits of this package](https://github.com/JsPowWow/reely/commits/main/packages/signals).

## License

MIT

## Credits

- The signal core implements the push-pull graph known from [Reactively](https://github.com/milomg/reactively), [@preact/signals-core](https://github.com/preactjs/signals) and [alien-signals](https://github.com/stackblitz/alien-signals), written from the concept.
- The signal tests are adapted from [@preact/signals-core](https://github.com/preactjs/signals), Copyright (c) 2022-present Preact Team, MIT licence.
