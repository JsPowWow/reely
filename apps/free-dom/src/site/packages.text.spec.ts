import { packagesText } from './packages.text';
import { ru } from './packages.text.ru';

describe('packagesText', () => {
  // the names of the values are code and keep their case, so a summary never starts with one
  it.each([
    ['en', packagesText()],
    ['ru', ru],
  ])('opens every summary with a capital letter, in %s', (_, text) => {
    const lowercase = [...Object.values(text.why), ...Object.values(text.short)].filter(
      (summary) => summary.charAt(0) !== summary.charAt(0).toUpperCase()
    );

    expect(lowercase).toEqual([]);
  });
});
