import { chooseLocale } from '../i18n/locale';
import { kB } from './measures';

describe('kB', () => {
  afterEach(() => chooseLocale('en'));

  it('writes a size as the language of the site does', () => {
    const english = kB(6186);
    chooseLocale('ru');

    expect([english, kB(6186)]).toEqual(['6.2 kB', '6,2 КБ']);
  });
});
