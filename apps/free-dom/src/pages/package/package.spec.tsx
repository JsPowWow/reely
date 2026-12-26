import { mount } from '@reely/dommy';
import { noop } from '@reely/utils';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { pagedPackages } from '../../site/site.packages';
import { clickButton, tick } from '../../testing/dom.testing';
import { allExamples } from '../../testing/package.testing';
import { PackagePage } from './package.page';

import type { PagedPackage } from '../../site/site.packages';

describe('PackagePage', () => {
  let host: HTMLElement;
  let dispose: VoidFunction = noop;

  const open = (name: PagedPackage): void => {
    host = document.createElement('div');
    dispose = mount(host, () => <PackagePage name={name} examples={allExamples[name]} />);
  };

  afterEach(() => {
    dispose();
    chooseLocale('en');
    vi.restoreAllMocks();
  });

  it.each(pagedPackages)('gives @reely/%s its name, install line, facts, a live example and its source', (name) => {
    open(name);

    expect(host.querySelector('h1')?.textContent).toBe(`@reely/${name}`);
    expect(host.querySelector('code')?.textContent).toBe(`npm i @reely/${name}`);
    expect(host.querySelector('dd')?.textContent).toMatch(/^\d+\.\d+\.\d+$/);
    expect(host.querySelector('figure > div > *')).not.toBeNull();
    expect(host.querySelector('[id^="source-caption-"]')?.textContent).toMatch(/\.tsx?$/);
    expect(document.title).toBe(`@reely/${name} | reely`);
  });

  it.each(pagedPackages)(
    'follows the first example of @reely/%s with a whole program to paste, copied as shown',
    (name) => {
      const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
      open(name);

      const start = host.querySelector('#paste-title')?.closest('section');
      start?.querySelector('button')?.click();

      expect(start?.querySelector('h2')?.textContent).toBe('Paste and run');
      expect(writeText).toHaveBeenCalledWith(start?.querySelector('pre code')?.textContent.trimEnd());
      expect(writeText.mock.lastCall?.[0]).toContain(`from '@reely/${name}'`);
    }
  );

  it('links the packages it is built on to their pages, and its README and npm page', () => {
    open('state-machine');

    const links = Array.from(host.querySelectorAll('dd a'), (link) => link.getAttribute('href'));

    expect(links).toEqual(['/basics', '/emitter', '/queue']);
    expect(
      host.querySelector('a[href="https://github.com/JsPowWow/reely/tree/main/packages/state-machine#readme"]')
    ).not.toBeNull();
    expect(host.querySelector('a[href="https://www.npmjs.com/package/@reely/state-machine"]')).not.toBeNull();
  });

  it('echoes under the logger example what reached the console, and gives the console back on leaving', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(noop);
    open('logger');
    tick(host);

    clickButton(host, 'Restore the cart');
    const echoed = host.querySelector('[data-console]')?.textContent;
    dispose();

    expect(echoed).toContain('[checkout] cart restored {"items":2}');
    expect(console.info).toBe(info);
  });

  it("leads from signals to dommy's docs, where signals drive the DOM", () => {
    open('signals');

    expect(host.querySelector('a[href="/dommy/docs/signals"]')?.textContent).toBe(
      'See them drive the DOM in dommy’s docs'
    );
  });

  it('ends with the reference of what the package exports, each name an anchor', () => {
    open('basics');

    expect(host.querySelector('main > section:last-child h2')?.textContent).toBe('What it exports');
    expect(host.querySelector('article#api-forEachSettled pre')?.textContent).toMatch(/^forEachSettled<T>\(/);
    expect(host.querySelector('article#api-messageOf')).not.toBeNull();
  });

  it('speaks Russian once it is chosen', async () => {
    open('queue');

    chooseLocale('ru');
    await textsLoaded();

    expect(host.querySelector('h2')?.textContent).toBe('Две бригады, пять машин');
  });
});
