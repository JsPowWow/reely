import { isNil } from '@reely/utils';

import { getDommyLogger } from '../../config';
import { isSafeAttributeEntry, removeAttribute, setAttribute } from './element.attributes';

// SVG has no writable properties for its attributes, so every value is an attribute under the
// name it is written with (`viewBox`, `stroke-width`).
export const assignSvgAttribute = <Element extends SVGElement>(
  element: Element,
  property: string,
  value: unknown
): Element => {
  const attributeName = property === 'className' ? 'class' : property;
  if (isNil(value)) {
    return removeAttribute(element, attributeName);
  }
  if (isSafeAttributeEntry(attributeName, value)) {
    return setAttribute(element, attributeName, String(value));
  }
  getDommyLogger()?.warn(`The SVG attribute was not assigned: `, property, value);
  return element;
};
