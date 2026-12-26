import { getDommyLogger } from '../config';

import type { ReactiveValue } from '../types/dommy.types';

/**
 * The type error of a plain value where a signal or a getter goes in; `Fix` puts what to write into the
 * message. Never met: it lets `T` be inferred from the value. Callable, so the prop is still a getter.
 */
export interface PassASignalOrGetterNotAValue<T, Fix extends string> extends ReactiveValue<T> {
  readonly readsItReactively: Fix;
}

/** For a caller without the types, to whom a plain value renders once. */
export const warnPlainValue = (flow: 'Show' | 'For' | 'Keyed', prop: 'when' | 'each' | 'value'): void => {
  getDommyLogger()?.warn(
    `${flow}: \`${prop}\` got a plain value, rendered once; pass a signal or a getter: \`${prop}={() => …}\``
  );
};
