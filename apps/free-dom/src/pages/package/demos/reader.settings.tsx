import { media, persisted } from '@reely/dommy-kit';

import { say, t, type DemoWord } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

import own from './demos.module.css';

const sizes = ['small', 'medium', 'large'] as const;
type Size = (typeof sizes)[number];

const labels: Record<Size, DemoWord> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
};

const isSize = (stored: unknown): stored is Size =>
  sizes.some((size) => size === stored);

// The size lives in localStorage: reload the page, or change
// it in a second tab, and this one follows. Both helpers
// stop with the render that made them.
export const ReaderSettings = (): Node => {
  const size = persisted<Size>('reader-size', 'medium', { is: isSize });
  const dark = media('(prefers-color-scheme: dark)');

  return (
    <div className={css.stack}>
      <div
        className={css.row}
        role='group'
        aria={{ ariaLabel: t('Text size') }}
      >
        {sizes.map((choice) => (
          <button
            type='button'
            aria={{ ariaPressed: () => size.value === choice }}
            onClick={() => (size.value = choice)}
          >
            {t(labels[choice])}
          </button>
        ))}
      </div>
      <article className={own.article} data-size={size}>
        {t('Three of us split the bill, and the waiter brought four forks.')}
      </article>
      <p className={css.note}>
        {() =>
          say(
            dark.value
              ? 'Your system asks for a dark page'
              : 'Your system asks for a light page'
          )
        }
      </p>
    </div>
  );
};
