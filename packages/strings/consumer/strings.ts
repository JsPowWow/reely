import { capitalize, plural, slugify } from '@reely/strings';

const name = capitalize('ada lovelace');
const slug = slugify('10 Tips for Remote Work in 2026!');
const files = plural(2, { one: 'file', other: 'files' }, 'en');
let rejected: unknown;
try {
  capitalize(42 as unknown as string);
} catch (error) {
  rejected = error;
}

if (
  name !== 'Ada Lovelace' ||
  slug !== '10-tips-for-remote-work-in-2026' ||
  files !== 'files' ||
  !(rejected instanceof TypeError)
) {
  throw new Error(`unexpected strings: ${JSON.stringify({ name, slug, files })}`);
}
