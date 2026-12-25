import { mount } from '@reely/dommy';

import { chooseLocale } from '../../../../i18n/locale';
import { textsLoaded } from '../../../../i18n/localized';
import { PlayCounter } from './play.counter';

describe('PlayCounter in Russian', () => {
  afterEach(() => {
    chooseLocale('en');
  });

  it('labels the count before it, so it never reads «1 запусков»', async () => {
    chooseLocale('ru');
    await textsLoaded();
    const host = document.createElement('div');
    document.body.append(host);
    const dispose = mount(host, PlayCounter);
    host.querySelector('input')?.click();
    const shown = host.querySelector('output')?.parentElement?.textContent;
    dispose();
    host.remove();

    expect(shown).toContain('Запуски:1');
  });
});
