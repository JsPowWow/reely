import { isNil } from '@reely/utils';

import type { DommyElement } from '../../types/dommy.types';
/**
 * Props that hold element state, set as properties: the live ones the user changes (`indeterminate` has
 * no attribute) and their defaults, which no attribute of the prop's own name reaches.
 */
const liveProperties = [
  'value',
  'checked',
  'selected',
  'indeterminate',
  'muted',
  'defaultValue',
  'defaultChecked',
  'defaultSelected',
  'defaultMuted',
] as const;

const livePropertiesSet: Set<string> = new Set(liveProperties);

export const isLiveProperty = (property: string): property is (typeof liveProperties)[number] =>
  livePropertiesSet.has(property);

// what `null` and `undefined` clear the state to: an empty value, the rest unset
const clearedState = (property: (typeof liveProperties)[number]): string | boolean =>
  property === 'value' || property === 'defaultValue' ? '' : false;

export const setLiveProperty = <Element extends DommyElement>(
  element: Element,
  property: (typeof liveProperties)[number],
  value: unknown
): Element => {
  Reflect.set(element, property, isNil(value) ? clearedState(property) : value);
  return element;
};
