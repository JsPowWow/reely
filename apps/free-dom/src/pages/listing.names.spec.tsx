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
});
