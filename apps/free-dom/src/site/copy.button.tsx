import { reportUncaught } from '@reely/basics';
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
}

/** Copies `text` to the clipboard, and says so, to a screen reader too. */
export const CopyButton = ({ text, label }: CopyButtonProps): Node => {
  const copied = signal(false);
  effect(() => copied.value && later(copiedFor, () => (copied.value = false)));

  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(text());
      copied.value = true;
    } catch (error) {
      reportUncaught(error);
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
      <span className='visually-hidden' aria={{ ariaLive: 'polite' }}>
        {() => (copied.value ? siteText().copy.done : '')}
      </span>
    </>
  );
};
