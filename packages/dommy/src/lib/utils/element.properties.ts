import { isSomeFunction } from '@reely/basics';
import type { Bivariant, PipeableFn } from '@reely/utils';
import { hasProperty, isInstanceOf, isKeyValueObject, isValidRecordKey } from '@reely/utils';

import { hasAriaAttribute, setAriaAttributes } from './attributes/element.aria.attributes';
import { isLiveProperty } from './attributes/element.live.properties';
import { hasStylesAttribute, setStyleAttributes } from './attributes/element.style.attributes';
import { applyValue } from './element.bindings';
import { addEventListenerHandler, isEventListenerHandler, toEventType } from './element.listeners';
import { assignProperty } from './element.property';
import { keepChoice } from './element.select';

import type { DOMElementFactoryOptionsProps, HtmlElementTag, DommyElement } from '../types/dommy.types';

const elementFactoryOptionsProps = {
  key: true,
  children: true,
  eventsAbortSignal: true,
  elementRef: true,
} satisfies Record<keyof Required<DOMElementFactoryOptionsProps<HtmlElementTag>>, boolean>;

export const isElementFactoryOptionProp = (
  property: unknown
): property is DOMElementFactoryOptionsProps<HtmlElementTag> => {
  return isValidRecordKey(property) && hasProperty(property, elementFactoryOptionsProps);
};

export const assignElementRef =
  <Element extends DommyElement>(maybeProps: unknown): PipeableFn<Element> =>
  (element: Element) => {
    if (hasProperty('elementRef', maybeProps)) {
      const { elementRef } = maybeProps;
      if (isSomeFunction(elementRef)) {
        // the props are unknown here; their types at `createElement` promise an `ElementRef`
        const ref: Bivariant<(element: Element) => void> = elementRef;
        ref(element);
      } else if (hasProperty('current', elementRef)) {
        elementRef.current = element;
      }
    }
    return element;
  };

// Live state (`value`, `checked`…) waits for `assignLiveProperties`, after the children.
export const assignProperties =
  <Element extends DommyElement>(maybeProps: unknown): PipeableFn<Element> =>
  (element: Element) => {
    if (!isKeyValueObject(maybeProps)) {
      return element;
    }

    if (hasStylesAttribute(maybeProps)) {
      setStyleAttributes(element, maybeProps.styles);
    }

    if (hasAriaAttribute(maybeProps)) {
      setAriaAttributes(element, maybeProps.aria);
    }

    const { styles: _ignoredStyles, aria: _ignoredAria, children: _ignoredChildren, ...restProps } = maybeProps;
    const { eventsAbortSignal: maybeSignal } = restProps;
    const eventsAbortSignal = isInstanceOf(AbortSignal, maybeSignal) ? maybeSignal : undefined;

    for (const [property, value] of Object.entries(restProps)) {
      switch (true) {
        case isElementFactoryOptionProp(property):
        case isLiveProperty(element, property): {
          break;
        }
        case isEventListenerHandler(property, value): {
          addEventListenerHandler(element, toEventType(property), value, eventsAbortSignal);
          break;
        }
        default: {
          applyValue(value, (current) => assignProperty(element, property, current));
        }
      }
    }
    return element;
  };

// After the children: a `select` value then finds the option it names, and `multiple` is already set.
export const assignLiveProperties =
  <Element extends DommyElement>(maybeProps: unknown): PipeableFn<Element> =>
  (element: Element) => {
    if (isKeyValueObject(maybeProps)) {
      for (const [property, value] of Object.entries(maybeProps)) {
        if (isLiveProperty(element, property)) {
          let latest: unknown;
          applyValue(value, (current) => {
            latest = current;
            assignProperty(element, property, current);
          });
          if (isInstanceOf(HTMLSelectElement, element) && (property === 'value' || property === 'selectedIndex')) {
            keepChoice(element, () => assignProperty(element, property, latest), !isSomeFunction(value));
          }
        }
      }
    }
    return element;
  };
