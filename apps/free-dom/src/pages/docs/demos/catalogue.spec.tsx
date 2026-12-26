import { chooseLocale } from '../../../i18n/locale';
import { textsLoaded } from '../../../i18n/localized';
import { clickButton, mounted } from '../../../testing/dom.testing';
import { itemDelay } from './catalogue';
import { CatalogueDemo } from './catalogue.live';

import css from './demos.module.css';

import type { Mounted } from '../../../testing/dom.testing';

const link = (view: Mounted, name: string): HTMLAnchorElement => {
  const found = Array.from(view.host.querySelectorAll('a')).find(
    (each) => (each.ariaLabel ?? each.textContent) === name
  );
  if (!found) {
    throw new Error(`No "${name}" link`);
  }
  return found;
};

describe('CatalogueDemo (list and details)', () => {
  let view: Mounted;

  const heading = (): string | null | undefined => view.host.querySelector('h3')?.textContent;
  // the element that scrolls: the one the pages are shown in
  const box = (): Element => view.host.querySelector(`.${css.pages}`) ?? view.host;
  const status = (): string | null | undefined => view.host.querySelector('[role="status"]')?.textContent;
  const open = async (name: string): Promise<void> => {
    link(view, name).click();
    await vi.advanceTimersByTimeAsync(itemDelay);
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    view = mounted(() => <CatalogueDemo />);
    document.body.append(view.host);
    await vi.advanceTimersByTimeAsync(0);
  });

  afterEach(() => {
    view.dispose();
    view.host.remove();
    chooseLocale('en');
    vi.useRealTimers();
  });

  it('keeps the list until the item has loaded, saying that one is coming', async () => {
    link(view, 'Oak desk lamp').click();
    await vi.advanceTimersByTimeAsync(itemDelay / 2);
    const whileLoading = [heading(), status()];
    await vi.advanceTimersByTimeAsync(itemDelay);

    expect(whileLoading).toEqual(['Items', 'Loading the item…']);
    expect([heading(), status()]).toEqual(['Oak desk lamp', '']);
    expect(document.activeElement?.textContent).toBe('Oak desk lamp');
  });

  it('goes back to the list where the reader had scrolled it', async () => {
    box().scrollTop = 120;
    await open('Cork board');
    const atDetails = box().scrollTop;

    clickButton(view.host, 'Back to the list');
    await vi.advanceTimersByTimeAsync(0);

    expect(atDetails).toBe(0);
    expect([heading(), box().scrollTop]).toEqual(['Items', 120]);
    expect(document.activeElement?.textContent).toBe('Items');
  });

  it('lands on the #delivery of the item once it has loaded', async () => {
    await open('Delivery of Beech chair');

    expect(heading()).toBe('Beech chair');
    expect(document.activeElement?.id).toBe('delivery');
  });

  it('says that there is no item with an unknown id, and leads back', async () => {
    await open('A discontinued item');
    const missing = [heading(), view.text().includes('No item has the id 99.')];

    link(view, 'All items').click();
    await vi.advanceTimersByTimeAsync(0);

    expect(missing).toEqual(['Not found', true]);
    expect(heading()).toBe('Items');
  });

  it('reports a failed load and loads it again from the same address', async () => {
    await open('Steel kettle');
    const failed = view.host.querySelector('[role="alert"]')?.textContent;

    link(view, 'Try again').click();
    await vi.advanceTimersByTimeAsync(0);
    const retrying = status();
    await vi.advanceTimersByTimeAsync(itemDelay);

    expect(failed).toContain('The item did not load.');
    expect(retrying).toBe('Loading the item…');
    expect([heading(), view.host.querySelector('[role="alert"]')]).toEqual(['Steel kettle', null]);

    clickButton(view.host, 'Back to the list');
    await vi.advanceTimersByTimeAsync(0);
    expect(heading()).toBe('Items');
  });

  it('speaks Russian with the site', async () => {
    chooseLocale('ru');
    await textsLoaded();

    expect(heading()).toBe('Товары');
    expect(link(view, 'Доставка: Буковый стул').textContent).toBe('Доставка');
  });
});
