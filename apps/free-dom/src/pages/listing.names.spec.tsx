import { mounted } from '../testing/dom.testing';
import { DocsPage } from './docs/docs.page';

describe('the listings of a page', () => {
  it('each have a name of their own, and a copy button named after them', () => {
    const page = mounted(() => <DocsPage slug='getting-started' />);
    const textOf = (id: string): string | null | undefined => page.host.querySelector(`#${id}`)?.textContent;
    const listings = Array.from(page.host.querySelectorAll('pre[tabindex="0"]'), (listing) =>
      textOf(listing.getAttribute('aria-labelledby')?.split(' ')[1] ?? '')
    );
    const buttons = Array.from(page.host.querySelectorAll('button[aria-label^="Copy the code"]'), (button) =>
      button.getAttribute('aria-label')
    );

    expect(listings.length).toBeGreaterThan(1);
    expect(new Set(listings).size).toBe(listings.length);
    expect(buttons).toEqual(listings.map((name) => `Copy the code: ${name}`));
    page.dispose();
  });

  // a program to copy compiles only with every module it imports
  it('include every module of its own a routing listing imports', () => {
    const page = mounted(() => <DocsPage slug='routing' />);
    const captions = Array.from(page.host.querySelectorAll('[id^="source-caption-"]'), (each) => each.textContent);
    const imported = Array.from(page.host.querySelectorAll('article pre code'), (listing) =>
      Array.from((listing.textContent ?? '').matchAll(/(?:from |import\()'\.\/([^']+)'/g), ([, name]) => name)
    ).flat();

    expect(imported.length).toBeGreaterThan(0);
    expect(imported.filter((name) => !captions.includes(`${name}.tsx`))).toEqual([]);
    page.dispose();
  });
});
