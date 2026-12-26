import { effect, signal } from '@reely/dommy';
import { later } from '@reely/dommy-kit';

import { siteText } from './site.text';

import css from './copy.button.module.css';

/** How long a copy is said to be made, in ms. */
const copiedFor = 2000;

interface CopyButtonProps {
  text: () => string;
  /** Says what is copied, as the button's accessible name. */
  label: () => string;
  /** The element that holds the text, shown whole: it is selected where the clipboard refuses. */
  shown: () => Node;
}

/** Copies `text` to the clipboard, or selects it where that is refused; says which, to a screen reader too. */
export const CopyButton = ({ text, label, shown }: CopyButtonProps): Node => {
  const copied = signal(false);
  const refused = signal(false);
  effect(() => copied.value && later(copiedFor, () => (copied.value = false)));
  const announced = (): string => {
    if (refused.value) {
      return siteText().copy.byHand;
    }
    return copied.value ? siteText().copy.done : '';
  };

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text());
      refused.value = false;
      copied.value = true;
    } catch {
      refused.value = true;
      window.getSelection()?.selectAllChildren(shown());
    }
  };

  return (
    <>
      <button
        type='button'
        className={css.copy}
        aria={{ ariaLabel: () => (copied.value ? siteText().copy.done : label()) }}
        onClick={() => void copy()}
      >
        {() => (copied.value ? siteText().copy.done : siteText().copy.copy)}
      </button>
      <span className={() => (refused.value ? css.hint : 'visually-hidden')} aria={{ ariaLive: 'polite' }}>
        {announced}
      </span>
    </>
  );
};
