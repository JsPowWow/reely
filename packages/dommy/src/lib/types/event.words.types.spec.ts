import { expectTypeOf, it } from 'vitest';

import type { EventTypeWords } from './event.words.types';

type KnownEventType = keyof GlobalEventHandlers extends infer Name
  ? Name extends `on${infer EventType}`
    ? EventType
    : never
  : never;

it('words only event types the DOM has', () => {
  expectTypeOf<keyof EventTypeWords>().toExtend<KnownEventType>();
});
