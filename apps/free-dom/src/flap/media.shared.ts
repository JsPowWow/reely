import { onCleanup, withOwner } from '@reely/dommy';
import type { Computed } from '@reely/dommy';
import { media } from '@reely/dommy-kit';
import { isNil } from '@reely/utils';

interface SharedQuery {
  readonly matches: Computed<boolean>;
  readonly release: VoidFunction;
  readers: number;
}

const queries = new Map<string, SharedQuery>();

/** `media` with one listener per query, however many renders read it; the last one to go removes it. */
export const sharedMedia = (query: string): Computed<boolean> => {
  let shared = queries.get(query);
  if (isNil(shared)) {
    // under no owner, so it outlives the render that happened to ask first
    shared = withOwner((release) => ({ matches: media(query), release, readers: 0 }), null);
    queries.set(query, shared);
  }
  const entry = shared;
  entry.readers += 1;
  onCleanup(() => {
    entry.readers -= 1;
    if (entry.readers === 0) {
      entry.release();
      queries.delete(query);
    }
  });
  return entry.matches;
};
