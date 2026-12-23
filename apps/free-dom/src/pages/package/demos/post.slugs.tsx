import { computed, signal } from '@reely/dommy';
import { capitalize, plural, slugify } from '@reely/strings';

import css from '../../../demo/examples.module.css';

import own from './demos.module.css';

// A blog post's title, typed in any script: every word gets
// its capital, and the address keeps letters, digits and
// hyphens only; a Latin letter loses its accent on the way.
// The count of its words takes the right English form.
export const PostSlugs = (): Node => {
  const title = signal('10 tips for remote work in 2026!');

  const slug = computed(() => slugify(title.value));
  const words = computed(() => slug.value.split('-').filter(Boolean).length);

  return (
    <div className={css.stack}>
      <label className={css.field}>
        Post title
        <input
          value={title}
          onInput={(event) => (title.value = event.currentTarget.value)}
        />
      </label>
      <h3 className={own.post}>{() => capitalize(title.value)}</h3>
      <p className={css.note}>
        <code>{() => `/blog/${slug.value}`}</code>
      </p>
      <p className={css.note}>
        {() =>
          `${words.value} ${plural(
            words.value,
            { one: 'word', other: 'words' },
            'en'
          )} in the address`
        }
      </p>
    </div>
  );
};
