import { SourceView } from '../demo/source.view';
import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { mounted } from '../testing/dom.testing';
import { CopyButton } from './copy.button';

const writeText = vi.fn<(text: string) => Promise<void>>();

const press = async (root: Element): Promise<void> => {
  root.querySelector('button')?.click();
  await vi.advanceTimersByTimeAsync(0);
};

describe('CopyButton', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    chooseLocale('en');
  });

  const view = () => mounted(() => <CopyButton text={() => 'npm i @reely/queue'} label={() => 'Copy the command'} />);

  it('writes the text to the clipboard, says so for a while and announces it', async () => {
    const page = view();
    const button = page.host.querySelector('button');
    const announced = page.host.querySelector('[aria-live="polite"]');
    expect([button?.textContent, button?.getAttribute('aria-label'), announced?.textContent]).toEqual([
      'Copy',
      'Copy the command',
      '',
    ]);

    await press(page.host);

    expect(writeText).toHaveBeenCalledWith('npm i @reely/queue');
    expect([button?.textContent, button?.getAttribute('aria-label'), announced?.textContent]).toEqual([
      'Copied',
      'Copied',
      'Copied',
    ]);
    await vi.advanceTimersByTimeAsync(2000);
    expect([button?.textContent, announced?.textContent]).toEqual(['Copy', '']);
    page.dispose();
  });

  it('speaks Russian', async () => {
    const page = view();
    chooseLocale('ru');
    await textsLoaded();

    await press(page.host);

    expect(page.host.querySelector('[aria-live]')?.textContent).toBe('Скопировано');
    page.dispose();
  });

  it('reports a clipboard that refuses, and claims nothing', async () => {
    const reported = vi.fn();
    vi.stubGlobal('reportError', reported);
    const refused = new Error('denied');
    writeText.mockRejectedValue(refused);
    const page = view();

    await press(page.host);

    expect(reported).toHaveBeenCalledWith(refused);
    expect(page.host.querySelector('button')?.textContent).toBe('Copy');
    page.dispose();
  });

  it.each([
    ['en', 'Copy the code: a.ts'],
    ['ru', 'Копировать код: a.ts'],
  ] as const)('names the copy button of a listing after it, in %s', async (language, button) => {
    chooseLocale(language);
    await textsLoaded();
    const page = mounted(() => <SourceView source={[[{ content: 'const a = 1;' }]]} caption='a.ts' />);
    expect(page.host.querySelector('button')?.getAttribute('aria-label')).toBe(button);
    page.dispose();
  });

  it('copies a whole listing, without its region markers', async () => {
    const page = mounted(() => (
      <SourceView
        source={['// #region focus', 'const a = 1;', '// #endregion', 'const b = 2;'].map((content) => [{ content }])}
        caption='a.ts'
      />
    ));

    await press(page.host);

    expect(writeText).toHaveBeenCalledWith('const a = 1;\nconst b = 2;');
    page.dispose();
  });
});
