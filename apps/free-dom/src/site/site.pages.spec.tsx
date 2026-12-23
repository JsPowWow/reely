import { mount } from '@reely/dommy';
import { isNil } from '@reely/utils';

import { siteRoutes } from '../routing/routes';
import { stubDialogs } from '../testing/dom.testing';
import { headsIn, sitePages } from './site.pages';

const described = (): string | null | undefined =>
  document.head.querySelector('meta[name="description"]')?.getAttribute('content');

describe('the head of a page', () => {
  beforeAll(stubDialogs);
  afterAll(async () => {
    await headsIn('en');
    localStorage.clear();
  });

  it.each(sitePages)(
    'is what $path shows once its script runs',
    async ({ path, head }) => {
      const view = await siteRoutes(path);
      if (isNil(view)) {
        throw new Error(`No page at ${path}`);
      }
      const host = document.createElement('div');
      const dispose = mount(host, view);
      await vi.dynamicImportSettled();

      // the target of the skip link, which a browser follows without its script too
      expect(host.querySelector('main#main h1'), 'main#main h1').not.toBeNull();

      expect(head().title).not.toBe('');
      expect(head().description).not.toBe('');
      expect(document.title).toBe(head().title);
      expect(described()).toBe(head().description);
      dispose();
    },
    15_000
  );

  it('is written in the language asked for, the not-found one too', async () => {
    const en = await headsIn('en');
    const ru = await headsIn('ru');

    expect(en.pages.find(({ path }) => path === '/signals')?.title).toBe('@reely/signals | reely');
    expect(ru.pages.find(({ path }) => path === '/signals')?.description).toContain('Реактивные');
    expect(ru.pages.filter(({ description }) => !/\p{Script=Cyrillic}/u.test(description))).toEqual([]);
    expect(ru.notFound.title).not.toBe(en.notFound.title);
  });
});
