import { plural } from './plural.js';

import type { PluralForms } from './plural.js';

const apples: PluralForms = { one: 'яблоко', few: 'яблока', many: 'яблок', other: 'яблока' };

describe('plural', () => {
  it.each([
    [0, 'files'],
    [1, 'file'],
    [2, 'files'],
    [21, 'files'],
  ])('picks the English form for %d: %s', (count, form) => {
    expect(plural(count, { one: 'file', other: 'files' }, 'en')).toBe(form);
  });

  it.each([
    [0, 'яблок'],
    [1, 'яблоко'],
    [2, 'яблока'],
    [5, 'яблок'],
    [11, 'яблок'],
    [21, 'яблоко'],
    [22, 'яблока'],
    [111, 'яблок'],
  ])('picks the Russian form for %d: %s', (count, form) => {
    expect(plural(count, apples, 'ru')).toBe(form);
  });

  it('takes the other form for a fraction in Russian', () => {
    expect(plural(1.5, { one: 'one', few: 'few', many: 'many', other: 'other' }, 'ru')).toBe('other');
  });

  it('falls back to other when a form is not given', () => {
    expect(plural(5, { one: 'узел', other: 'узла' }, 'ru')).toBe('узла');
  });

  it('follows the runtime default locale when none is given', () => {
    const forms = { one: 'one', two: 'two', few: 'few', many: 'many', zero: 'zero', other: 'other' };

    expect(plural(1, forms)).toBe(plural(1, forms, new Intl.PluralRules().resolvedOptions().locale));
  });
});
