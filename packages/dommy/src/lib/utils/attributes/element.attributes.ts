import { isBoolean, isString } from '@reely/basics';
import { isNumber } from '@reely/utils';

import { isEventHandlerName } from '../element.listeners';

import type { DommyElement } from '../../types/dommy.types';

/**
 * A primitive under a name that is not an `on*` slot in any casing (HTML lowercases `ONCLICK`), so a
 * string never becomes an inline handler.
 */
export const isSafeAttributeEntry = (attributeName: string, value: unknown): value is string | number | boolean =>
  !isEventHandlerName(attributeName.toLowerCase()) && (isString(value) || isNumber(value) || isBoolean(value));

export const setAttribute = <Element extends DommyElement>(
  element: Element,
  attributeName: string,
  value: string
): Element => {
  element.setAttribute(attributeName, value);
  return element;
};

export const removeAttribute = <Element extends DommyElement>(element: Element, attributeName: string): Element => {
  element.removeAttribute(attributeName);
  return element;
};
