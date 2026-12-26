import { hasSome, reportUncaught } from '@reely/basics';
import type { Nullable } from '@reely/utils';
import { isNil } from '@reely/utils';

// what a piece of work must release when it ends: its effects, cleanups and nested owners
export class OwnerNode {
  // allocated with the first cleanup, as most owners never hold one
  #cleanups: Nullable<Set<() => void>> = null;
  // a disposed owner holds nothing, so what it is given later goes at once
  #disposed = false;

  /** Holds `cleanup` until `owner` is disposed; a disposed owner runs it now, no owner holds nothing. */
  public static hold(owner: Nullable<OwnerNode>, cleanup: () => void): void {
    if (isNil(owner)) {
      return;
    }
    if (owner.#disposed) {
      cleanup();
    } else {
      owner.#cleanups ??= new Set();
      owner.#cleanups.add(cleanup);
    }
  }

  /** Whether disposing `owner` would run anything. */
  public static holdsAny(owner: OwnerNode): boolean {
    return hasSome(owner.#cleanups) && owner.#cleanups.size > 0;
  }

  /** Forgets `cleanup`, released by itself before `owner` goes. */
  public static drop(owner: Nullable<OwnerNode>, cleanup: () => void): void {
    if (hasSome(owner)) {
      owner.#cleanups?.delete(cleanup);
    }
  }

  /** Runs every cleanup, the last held first, even when one throws; the first error is rethrown, the others are reported. */
  public static dispose(owner: OwnerNode): void {
    const held = owner.#cleanups;
    owner.#disposed = true;
    owner.#cleanups = null;
    if (isNil(held)) {
      return;
    }
    // reverse order of creation, like a stack of resources
    const cleanups = [...held].reverse();
    let failure: Nullable<{ readonly error: unknown }> = null;
    for (const cleanup of cleanups) {
      try {
        cleanup();
      } catch (error) {
        if (isNil(failure)) {
          failure = { error };
        } else {
          reportUncaught(error);
        }
      }
    }
    if (hasSome(failure)) {
      throw failure.error;
    }
  }
}

/**
 * What a piece of work must release when it ends: its effects, cleanups and nested owners. Opaque:
 * `getOwner` captures one for `withOwner`.
 */
export type Owner = OwnerNode;

let currentOwner: Nullable<Owner> = null;

/** For code that runs later, such as a callback creating effects, to pass to `withOwner`. */
export const getOwner = (): Nullable<Owner> => currentOwner;

/** Registers a release in the running owner; outside any owner nothing holds it, and it never runs. */
export const onCleanup = (cleanup: () => void): void => {
  OwnerNode.hold(currentOwner, cleanup);
};

/**
 * Runs `fn` under a new owner nested in `parent` and passes it `dispose`. Every cleanup runs even
 * when one throws; the first error is rethrown after all have run and later ones are reported as
 * uncaught. When `fn` throws, its error is rethrown and every cleanup error is reported. Under a disposed `parent`, the new owner is disposed at once, and so is everything `fn`
 * registers with it.
 */
export const withOwner = <T>(fn: (dispose: () => void) => T, parent: Nullable<Owner> = currentOwner): T => {
  const owner = new OwnerNode();
  const dispose = (): void => {
    OwnerNode.drop(parent, dispose);
    OwnerNode.dispose(owner);
  };
  OwnerNode.hold(parent, dispose);

  const previous = currentOwner;
  currentOwner = owner;
  try {
    return fn(dispose);
  } catch (error) {
    // work that failed leaves nothing subscribed
    currentOwner = previous;
    try {
      dispose();
    } catch (cleanupError) {
      // the error of the work is the one to throw
      reportUncaught(cleanupError);
    }
    throw error;
  } finally {
    currentOwner = previous;
  }
};
