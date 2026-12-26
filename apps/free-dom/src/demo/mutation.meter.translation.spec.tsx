import { chooseLocale, locale } from '../i18n/locale';
import { localized, textsLoaded } from '../i18n/localized';
import { flushMutations, readWrites } from '../testing/dom.testing';
import { firstRenderMs, MutationMeter } from './mutation.meter';

/** A meter past its first render, around a demo with one label of its own and two that follow the language. */
const make = async () => {
  const hint = localized('Count', async () => 'Счёт');
  const own = document.createTextNode('0');
  vi.useFakeTimers();
  const meter = MutationMeter({
    children: (
      <div>
        {own}
        <span aria={{ ariaLabel: () => locale.value }}>{hint}</span>
      </div>
    ),
  });
  await vi.advanceTimersByTimeAsync(firstRenderMs);
  vi.useRealTimers();
  const counts = (): string[] => readWrites(meter).slice(1);
  return { own, counts, meter };
};

describe('MutationMeter across a language switch', () => {
  afterEach(() => {
    chooseLocale('en');
    localStorage.clear();
  });

  it('counts nothing of the words put in another language, those that arrive later included', async () => {
    const { counts, meter } = await make();

    chooseLocale('ru');
    await textsLoaded();
    await flushMutations();
    const russian = counts();
    chooseLocale('en');
    await flushMutations();

    expect(meter.querySelector('span')?.textContent).toBe('Count');
    expect(russian).toEqual(['0', '0', '0', '0']);
    expect(counts()).toEqual(['0', '0', '0', '0']);
  });

  it('counts what the demo writes right before a switch and right after it', async () => {
    const { own, counts } = await make();

    own.data = '1';
    await Promise.resolve();
    chooseLocale('ru');
    await textsLoaded();
    await flushMutations();
    own.data = '2';
    await flushMutations();

    expect(counts()).toEqual(['2+1', '0', '0', '0']);
  });

  it('counts nothing of a switch made in another tab', async () => {
    const { counts } = await make();

    localStorage.setItem('reely.locale', '"ru"');
    window.dispatchEvent(new StorageEvent('storage', { key: 'reely.locale', newValue: '"ru"', storageArea: localStorage }));
    await textsLoaded();
    await flushMutations();

    expect(locale.value).toBe('ru');
    expect(counts()).toEqual(['0', '0', '0', '0']);
  });
});
