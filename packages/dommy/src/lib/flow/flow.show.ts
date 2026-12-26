import { isSomeFunction } from '@reely/basics';
import { untracked } from '@reely/signals';
import { isTruthy, noop } from '@reely/utils';
import type { Truthy } from '@reely/utils';

import { bindValue } from '../utils/element.bindings';
import { toNodes } from '../utils/element.children';
import { warnPlainValue } from './flow.plain';
import { createFlowSlot } from './flow.slot';

import type { ReactiveValue, ReelyNode } from '../types/dommy.types';
import type { PassASignalOrGetterNotAValue } from './flow.plain';

export interface ShowProps<T = unknown> {
  /** A signal or getter, not the value read from it: only a change of its truthiness switches the branch. */
  when: ReactiveValue<T> | (T & PassASignalOrGetterNotAValue<T, 'when={() => …}'>);
  /**
   * A plain child is built once by the caller and kept while hidden, its bindings live. A function
   * builds the branch each time it is shown and gets `when` narrowed to its truthy value, read
   * reactively. A lone signal or getter counts as that function, so it is read once per show.
   */
  children: ReelyNode | ((value: ReactiveValue<Truthy<T>>) => ReelyNode);
  /** Plain or a function, as `children`; nothing by default. */
  fallback?: ReelyNode | (() => ReelyNode);
}

/**
 * Shows one of two branches by the truthiness of `when`. A hidden function branch is removed with
 * its subscriptions; a plain one is only taken out of the document.
 */
export const Show = <T>({ when, children, fallback }: ShowProps<T>): DocumentFragment => {
  const slot = createFlowSlot('Show');
  // takes a plain branch back out before the slot removes what it shows
  let park: VoidFunction = noop;
  const read: ReactiveValue<T> = isSomeFunction(when) ? when : (): T => when;

  // parked in a fragment, not loose: a flow inside still has a parent to render into
  const keep = (content: ReelyNode): (() => ReelyNode) => {
    const parked = document.createDocumentFragment();
    parked.append(...toNodes(content));
    return () => {
      park = (): void => parked.append(...slot.nodes());
      return Array.from(parked.childNodes);
    };
  };

  const buildShown =
    (build: (value: ReactiveValue<Truthy<T>>) => ReelyNode): ((first: Truthy<T>) => ReelyNode) =>
    (first) => {
      // the branch goes before a falsy value reaches its bindings; a late read gets the last truthy one
      let latest = first;
      return build(() => {
        const current = read();
        if (isTruthy(current)) {
          latest = current;
        }
        return latest;
      });
    };

  const renderShown = isSomeFunction(children) ? buildShown(children) : keep(children);
  const renderHidden = isSomeFunction(fallback) ? fallback : keep(fallback);

  const switchBranch = (): void => {
    const current = untracked(read);
    park();
    park = noop;
    slot.show(isTruthy(current) ? (): ReelyNode => renderShown(current) : renderHidden);
  };

  if (isSomeFunction(when)) {
    bindValue(() => Boolean(when()), switchBranch);
  } else {
    warnPlainValue('Show', 'when');
    untracked(switchBranch);
  }
  return slot.fragment;
};
