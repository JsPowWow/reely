# @reely/strings

[Live docs](https://reely-free-dom.netlify.app/strings)

Capitalize words, make URL slugs and pick the plural form of a word.

```sh
npm i @reely/strings
```

```ts
import { capitalize, plural, slugify } from '@reely/strings';

capitalize('ada lovelace'); // 'Ada Lovelace': every word by default
capitalize('LONDON', false); // 'London': the first letter, the rest lowercased

const url = `/blog/${slugify('10 Tips for Remote Work in 2026!')}`; // '/blog/10-tips-for-remote-work-in-2026'

const apples = { one: 'яблоко', few: 'яблока', many: 'яблок', other: 'яблока' };
plural(1, apples, 'ru'); // 'яблоко'
plural(3, apples, 'ru'); // 'яблока'
plural(11, apples, 'ru'); // 'яблок'
```

`slugify` keeps letters of every script, digits and hyphens: a Latin letter loses its accent (`Café` → `cafe`, `Łódź` → `lodz`, `Straße` → `strasse`), Cyrillic and other scripts stay as they are, with their vowel signs (`Моя машина` → `моя-машина`), and anything else, `²` and `½` included, is dropped. `capitalize` capitalizes words in any script; an apostrophe inside a word does not start a new one (`don't stop` → `Don't Stop`). Both throw a `TypeError` for anything but a string.

`plural(count, forms, locale?)` picks `forms[rule]`, where `rule` is what [`Intl.PluralRules`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/PluralRules) selects for `count` in `locale` (`zero`, `one`, `two`, `few`, `many` or `other`); a rule without a form takes `other`, the one form `PluralForms` requires. Without a `locale` it follows the runtime's own, so pass one when the words are in a fixed language. It returns the word only: write the number yourself.

## Numbers

Format numbers with `Intl.NumberFormat` directly: it already groups digits, rounds and writes currencies and units by locale, so the package does not wrap it.

```ts
import { plural } from '@reely/strings';

const count = 12500;
const number = new Intl.NumberFormat('en-US').format(count); // '12,500'
const line = `${number} ${plural(count, { one: 'file', other: 'files' }, 'en-US')}`; // '12,500 files'

const price = new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(9.5); // '9,50 €'
```

## Changelog

Every version is tagged [`release/@reely/strings/<version>`](https://github.com/JsPowWow/reely/tags); what went into it is in the
[commits of this package](https://github.com/JsPowWow/reely/commits/main/packages/strings).
