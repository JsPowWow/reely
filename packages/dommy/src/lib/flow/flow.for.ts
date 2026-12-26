import { forEachSettled, hasSome, isSomeFunction } from '@reely/basics';
import { getOwner, signal, subscribe, untracked, withOwner } from '@reely/signals';
import type { Signal } from '@reely/signals';
import { hasProperty, isInstanceOf, isNil } from '@reely/utils';

import { getDommyLogger } from '../config';
import { toNodes } from '../utils/element.children';
import { createAnchors, insertBefore, rangeOf, removeNodes } from '../utils/element.range';
import { reportIfUnowned } from '../utils/element.unowned';
import { warnPlainValue } from './flow.plain';

import type { ReactiveValue, ReelyNode } from '../types/dommy.types';

/**
 * The type error of an array in `each`. Never met: it lets `T` be inferred from the array, so one
 * error is reported and `by` and `children` stay typed. Callable, so `each` is still a getter.
 */
interface PassASignalOrGetterNotAnArray<T> extends ReactiveValue<readonly T[]> {
  readonly forReadsItsListReactively: never;
}

export interface ForProps<T> {
  /** A signal or getter of the list, not the array read from it: the rows follow it. */
  each: ReactiveValue<readonly T[]> | (readonly T[] & PassASignalOrGetterNotAnArray<T>);
  /** An item with the same key keeps its row. Named `by`, since JSX keeps `key` for itself. */
  by: (item: T) => PropertyKey;
  /** Renders one row, once per key; `item` and `index` follow later updates of that key. */
  children: (item: ReactiveValue<T>, index: ReactiveValue<number>) => ReelyNode;
}

interface Row<T> {
  /** The row is moved and removed as the range from `first` to `last`. */
  readonly first: Node;
  readonly last: Node;
  readonly item: Signal<T>;
  readonly index: Signal<number>;
  readonly dispose: VoidFunction;
}

// The longest increasing run of old positions: rows outside it are the fewest that must move.
const findStaying = (oldPositions: readonly number[]): Set<number> => {
  // tails[k]: index in oldPositions of the smallest tail of an increasing run of length k + 1
  const tails: number[] = [];
  const previous: number[] = oldPositions.map(() => -1);
  oldPositions.forEach((position, i) => {
    if (position < 0) {
      return;
    }
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if ((oldPositions[tails[middle] ?? 0] ?? 0) < position) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    previous[i] = low > 0 ? tails[low - 1] ?? -1 : -1;
    tails[low] = i;
  });
  const staying = new Set<number>();
  for (let i = tails.at(-1) ?? -1; i >= 0; i = previous[i] ?? -1) {
    staying.add(i);
  }
  return staying;
};

// Moving a node blurs the element focused inside it. Focus is read from the list's own tree: the
// document sees only the host of a shadow root.
const keepFocus = (list: Node, move: VoidFunction): void => {
  const root = list.getRootNode();
  const activeElement = (): unknown => (hasProperty('activeElement', root) ? root.activeElement : null);
  const focused = activeElement();
  move();
  if (isInstanceOf(HTMLElement, focused) && focused.isConnected && activeElement() !== focused) {
    focused.focus({ preventScroll: true });
  }
};

/**
 * Renders a keyed list: one row per key, created once and moved, never recreated, so focus and
 * state inside rows survive; a row of a gone key is removed with its subscriptions. An update in
 * which `by` or a row throws leaves the list as it was.
 */
export const For = <T>({ each, by, children }: ForProps<T>): DocumentFragment => {
  const owner = getOwner();
  const { fragment, end } = createAnchors('For');
  let rows = new Map<PropertyKey, Row<T>>();

  const createRow = (value: T, position: number): Row<T> =>
    withOwner((dispose) => {
      const item = signal(value);
      const index = signal(position);
      // an empty row still needs a node to keep its place by
      const [first = document.createTextNode(''), ...rest] = toNodes(children(item, index));
      // the nodes become siblings, so the row is a range from its first node on
      document.createDocumentFragment().append(first, ...rest);
      return { first, last: rest.at(-1) ?? first, item, index, dispose };
    }, owner);

  // The common update, rows changed but none added, gone or moved: only the items are written.
  // `false`, with nothing written, when the keys differ.
  const updateInPlace = (items: readonly T[]): boolean => {
    if (items.length !== rows.size) {
      return false;
    }
    // every key is read before any item is written, so a `by` that throws changes nothing
    const keys = rows.keys();
    for (const value of items) {
      if (keys.next().value !== by(value)) {
        return false;
      }
    }
    const kept = rows.values();
    for (const value of items) {
      const row = kept.next().value;
      if (hasSome(row)) {
        row.item.value = value;
      }
    }
    return true;
  };

  const rebuild = (items: readonly T[]): void => {
    const next = new Map<PropertyKey, Row<T>>();
    const built: Row<T>[] = [];
    // in step with `next`: its rows, what they show now, and where they stood (-1 for a new one)
    const ordered: Row<T>[] = [];
    const values: T[] = [];
    const oldPositions: number[] = [];
    try {
      for (const value of items) {
        const itemKey = by(value);
        if (next.has(itemKey)) {
          getDommyLogger()?.warn(`For: duplicate key ${String(itemKey)}; the item is not rendered`);
          continue;
        }
        let row = rows.get(itemKey);
        if (isNil(row)) {
          row = createRow(value, next.size);
          built.push(row);
          oldPositions.push(-1);
        } else {
          oldPositions.push(row.index.peek());
        }
        next.set(itemKey, row);
        ordered.push(row);
        values.push(value);
      }
    } catch (error) {
      forEachSettled(built, (row) => row.dispose());
      throw error;
    }
    // written only once every new row exists, so an update that throws changes nothing
    values.forEach((value, position) => {
      const row = ordered[position];
      if (hasSome(row)) {
        row.item.value = value;
        row.index.value = position;
      }
    });

    for (const [itemKey, row] of rows) {
      if (!next.has(itemKey)) {
        row.dispose();
        removeNodes(rangeOf(row.first, row.last));
      }
    }

    const staying = findStaying(oldPositions);
    keepFocus(end, () => {
      ordered.reduceRight<Node>((anchor, row, position) => {
        if (!staying.has(position)) {
          insertBefore(anchor, rangeOf(row.first, row.last));
        }
        return row.first;
      }, end);
    });
    rows = next;
  };

  const update = (items: readonly T[]): void => {
    if (!updateInPlace(items)) {
      rebuild(items);
    }
  };

  reportIfUnowned();
  if (isSomeFunction(each)) {
    // every notification re-reads the list, not only a new array: a list changed in place is diffed too
    subscribe(each, update);
  } else {
    warnPlainValue('For', 'each');
    untracked(() => update(each));
  }
  return fragment;
};
