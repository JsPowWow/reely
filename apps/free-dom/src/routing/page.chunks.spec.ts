import { isInstanceOf } from '@reely/utils';

import { chooseLocale } from '../i18n/locale';
import { localized } from '../i18n/localized';
import { chunk } from './page.chunks';

describe('a page chunk', () => {
  afterAll(() => {
    chooseLocale('en');
    localStorage.clear();
  });

  // a demo shown in English and then rewritten would count the translation as its own writes
  it('is shown once the Russian words it brings are here', async () => {
    chooseLocale('ru');
    const slowly = (): Promise<string> => new Promise((loaded) => setTimeout(loaded, 20, 'Привет'));

    const page = await chunk(async () => ({ words: localized('Hello', slowly) }))(({ words }) =>
      document.createTextNode(words())
    );

    const shown = page();
    expect(isInstanceOf(Node, shown) && shown.textContent).toBe('Привет');
  });
});
