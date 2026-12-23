import { isNil } from '@reely/utils';

import type { DommyElement } from '../../types/dommy.types';

/**
 * Props that hold element state no attribute of their own name reaches: the live ones the user or the
 * media changes and their defaults, each with what `null` and `undefined` clear it to.
 */
const clearedStates = {
  value: '',
  valueAsNumber: NaN,
  checked: false,
  selected: false,
  selectedIndex: -1,
  indeterminate: false,
  muted: false,
  volume: 1,
  currentTime: 0,
  playbackRate: 1,
  defaultValue: '',
  defaultChecked: false,
  defaultSelected: false,
  defaultMuted: false,
  defaultPlaybackRate: 1,
} as const;

type LiveProperty = keyof typeof clearedStates;

// only where the element has the property: elsewhere (SVG, a custom element without it) it is an attribute
export const isLiveProperty = (element: DommyElement, property: string): property is LiveProperty =>
  Object.hasOwn(clearedStates, property) && property in element;

export const setLiveProperty = <Element extends DommyElement>(
  element: Element,
  property: LiveProperty,
  value: unknown
): Element => {
  Reflect.set(element, property, isNil(value) ? clearedStates[property] : value);
  return element;
};
