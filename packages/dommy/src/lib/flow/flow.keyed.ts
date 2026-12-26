import { isSomeFunction } from '@reely/basics';
import { untracked } from '@reely/signals';

import { bindValue } from '../utils/element.bindings';
import { warnPlainValue } from './flow.plain';
import { createFlowSlot } from './flow.slot';

import type { ReactiveValue, ReelyNode } from '../types/dommy.types';
import type { PassASignalOrGetterNotAValue } from './flow.plain';

export interface KeyedProps<T> {
  /** A signal or getter, not the value read from it. */
  value: ReactiveValue<T> | (T & PassASignalOrGetterNotAValue<T, 'value={() => …}'>);
  /** `null` and `undefined` come too; return `null` for no branch. */
  children: (value: T) => ReelyNode;
}

/**
 * Builds a new branch, with new state, whenever the value changes; the old one is removed with its
 * subscriptions. `Show` keeps its branch while the truthiness stays; `Keyed` only while the value does.
 */
export const Keyed = <T>({ value, children }: KeyedProps<T>): DocumentFragment => {
  const slot = createFlowSlot('Keyed');
  const build = (current: T): void => slot.show(() => children(current));
  if (isSomeFunction(value)) {
    bindValue(value, build);
  } else {
    warnPlainValue('Keyed', 'value');
    untracked(() => build(value));
  }
  return slot.fragment;
};
