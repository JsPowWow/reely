import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { clickButton, mounted } from '../testing/dom.testing';
import { FailedPage } from './failed.page';

describe('FailedPage', () => {
  afterEach(() => {
    chooseLocale('en');
  });

  it('keeps the site header around what failed, with a way to try again and a way out', () => {
    const retry = vi.fn();
    const page = mounted(() => <FailedPage retry={retry} />);

    clickButton(page.host, 'Retry');

    expect(page.host.querySelector('header nav')).not.toBeNull();
    expect(page.host.querySelector('h1')?.textContent).toBe('This page failed to load.');
    expect(page.host.querySelector('main a')?.getAttribute('href')).toBe('/#packages');
    expect(retry).toHaveBeenCalledOnce();
    page.dispose();
  });

  it('speaks Russian', async () => {
    const page = mounted(() => <FailedPage />);

    chooseLocale('ru');
    await textsLoaded();

    expect(page.host.querySelector('main button')?.textContent).toBe('Повторить');
    page.dispose();
  });
});
