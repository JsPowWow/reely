# @reely/basics

[Live docs](https://reely-free-dom.netlify.app/basics)

Small general helpers for TypeScript: typed, tree-shakeable, no dependencies.

```sh
npm i @reely/basics
```

## Guards

```ts
import { hasSome, isBoolean, isPlainObject, isSomeFunction, isString } from '@reely/basics';

type Draft = { text: string };

declare const user: { avatarUrl: string | null };
declare const img: HTMLImageElement;
declare const options: { onSave: boolean | ((draft: Draft) => void) };
declare const draft: Draft;
declare const saved: { query: unknown; muted: unknown; theme: unknown };
declare const search: (query: string) => void;
declare const player: HTMLAudioElement;
declare const theme: Record<PropertyKey, unknown>;

if (hasSome(user.avatarUrl)) img.src = user.avatarUrl; // neither `null` nor `undefined`: `string | null` narrows to `string`
if (isSomeFunction(options.onSave)) options.onSave(draft); // can be called: `boolean | ((draft: Draft) => void)` narrows to the function
if (isString(saved.query)) search(saved.query); // a string primitive, not a boxed `new String()`: `unknown` narrows to `string`
if (isBoolean(saved.muted)) player.muted = saved.muted; // `true` or `false`, not a boxed `new Boolean()`: `unknown` narrows to `boolean`
if (isPlainObject(saved.theme)) Object.assign(theme, saved.theme); // made by `{}`, `new Object()` or `Object.create(null)`, not an array, a class instance or a built-in: narrows to `Record<PropertyKey, unknown>`
```

`isSomeFunction` narrows an `unknown` value to a function type that TypeScript does not let you call, since its parameters are not known.

## Errors

`forEachSettled(items, callback, message?)` calls `callback` for every item even when some calls throw, then throws what they threw: a single error as is, several as an `AggregateError` with `message`. If iterating over `items` itself throws, the calls stop there and that error is included, after the others.

```ts
import { forEachSettled, reportUncaught } from '@reely/basics';

declare const trackers: { track: (event: string, data: unknown) => void }[];
declare const order: { id: string };
declare const inviteLink: string;

forEachSettled(trackers, (tracker) => tracker.track('checkout', order), 'Analytics trackers threw'); // one broken tracker does not silence the others

void navigator.clipboard.writeText(inviteLink).catch(reportUncaught); // nobody awaits this promise
```

`reportUncaught(error)` reports an error that no caller can catch as an uncaught one: through the platform's `reportError`, or, where there is none, by throwing from a microtask. It reaches `window.onerror` in a browser and `uncaughtException` in Node.

`toErrorWithMessage(error)` turns any thrown value into an `Error`, and `messageOf(error)` returns its message. An `Error` is returned as it is. Otherwise the new `Error` gets the object's string `message`, the thrown string, or the value as JSON.

```ts
import { messageOf } from '@reely/basics';

declare const car: { name: string };
declare const saveCar: (saved: typeof car) => Promise<void>;
declare const banner: { show: (text: string) => void };

try {
  await saveCar(car);
} catch (error) {
  banner.show(`Could not save the car: ${messageOf(error)}`); // an Error, a thrown string, a `{ message }` from an API
}
```

## References

A reference ("ref") receives a value that arrives later, such as an element once a view library has created it. `createObjectReference()` returns the object kind, a box whose `current` is `null` until a value is put in. The other kind, `ReferenceCallback<T>`, is a function that gets the value (or `null` when it goes away). `Ref<T>` is either of them or `null`, for an API that takes any kind of ref.

```ts
import { createObjectReference } from '@reely/basics';

const search = createObjectReference<HTMLInputElement>();
// … a view sets `search.current` when it creates the field
document.addEventListener('keydown', (event) => {
  if (event.key === '/') search.current?.focus();
});
```

## Changelog

Every version is tagged [`release/@reely/basics/<version>`](https://github.com/JsPowWow/reely/tags); what went into it is in the
[commits of this package](https://github.com/JsPowWow/reely/commits/main/packages/basics).
