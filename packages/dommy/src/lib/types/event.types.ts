import type { Bivariant } from '@reely/utils';

import type { DommyElement } from './dommy.types';
import type { EventTypeWords } from './event.words.types';
/** Any DOM event a handler prop can receive. */
export type DOMElementEventType = Event;

export type DOMElementEvent<Evt extends DOMElementEventType, Elt extends DommyElement> = Omit<Evt, 'currentTarget'> &
  Readonly<{ currentTarget: Elt }>;

/**
 * Handler props of an element: the DOM name `onkeydown` and its camelCase form `onKeyDown`,
 * a capital letter for every word: `onPointerMove` as in React, though `dblclick` is `onDblClick`;
 * and `on:` before the exact name of any event, a custom one included (`on:flight-booked`).
 */
export type DOMElementEvents<T extends DommyElement> = ExactNameEvents<T> & {
  [K in HandlerName as K | CamelCaseHandlerName<K>]?: DOMElementEventHandlerProp<HandlerEvent<K>, T>;
};

/**
 * A name `HTMLElementEventMap` declares (augment it for a custom event) types the handler's event;
 * any other name gives an `Event`.
 */
type ExactNameEvents<T extends DommyElement> = {
  [K in keyof HTMLElementEventMap as `on:${K}`]?: DOMElementEventHandlerProp<HTMLElementEventMap[K], T>;
} & {
  [name: `on:${string}`]: AnyNameHandlerProp<T> | undefined;
};

// bivariant: an index signature must also take the handlers of the declared names, each typed narrower
type AnyNameHandlerProp<T extends DommyElement> =
  | Bivariant<DOMElementEventHandler<Event, T>>
  | ({ handleEvent: Bivariant<DOMElementEventHandler<Event, T>> } & DOMElementEventHandlerOptions)
  | readonly AnyNameHandlerProp<T>[];

type HandlerName = Extract<keyof GlobalEventHandlers, `on${string}`>;

/** The event a handler receives: `PointerEvent` for `onclick`, `KeyboardEvent` for `onkeydown`. */
type HandlerEvent<K extends HandlerName> =
  NonNullable<GlobalEventHandlers[K]> extends (event: infer Evt) => unknown ? Extract<Evt, Event> : never;

type CamelCaseHandlerName<K> = K extends `on${infer EventType}`
  ? `on${EventType extends keyof EventTypeWords ? EventTypeWords[EventType] : Capitalize<EventType>}`
  : never;

export type DOMElementEventHandler<Evt extends DOMElementEventType, Elt extends DommyElement> = (
  event: DOMElementEvent<Evt, Elt>
) => void;

export type DOMElementEventHandlerOptions = AddEventListenerOptions & EventListenerOptions;

export type DOMElementEventHandlerDescriptor<Evt extends DOMElementEventType, Elt extends DommyElement> = {
  handleEvent: DOMElementEventHandler<Evt, Elt>;
} & DOMElementEventHandlerOptions;

export type DOMElementEventHandlerProp<Evt extends DOMElementEventType, Elt extends DommyElement> =
  | DOMElementEventHandler<Evt, Elt>
  | DOMElementEventHandlerDescriptor<Evt, Elt>
  | readonly DOMElementEventHandlerProp<Evt, Elt>[];
