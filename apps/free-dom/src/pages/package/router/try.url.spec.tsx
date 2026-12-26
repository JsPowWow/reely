import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { mounted, typeInto } from '../../../testing/dom.testing';
import { TryUrl } from './try.url';

const row = (host: Element, pattern: string): string =>
  host.querySelector(`[data-pattern='${pattern}']`)?.getAttribute('data-status') ?? '';

const settled = (): Promise<void> => new Promise((done) => setTimeout(done));

describe('TryUrl', () => {
  // jsdom lays nothing out: measured in a browser, where a phone wraps the Russian answer to two lines
  it('holds two lines for its answer on a phone, so one that comes after the page pushes nothing down', () => {
    const css = readFileSync(resolve(__dirname, 'router.page.module.css'), 'utf8');

    expect(css).toMatch(/@media \(max-width: 45em\) \{\s*\.result \{\s*min-height: 2lh;/);
  });

  it('shows which pattern answers the address typed, with its params', async () => {
    const view = mounted(TryUrl);

    typeInto(view.host, '/inbox/42');
    await settled();

    expect(row(view.host, '/:folder/:id')).toBe('answered');
    expect(row(view.host, '/products/:slug')).toBe('mismatch');
    expect(row(view.host, '/*rest')).toBe('unreached');
    expect(view.host.querySelector('[role="status"]')?.textContent).toContain("{ folder: 'inbox', id: '42' }");
    view.dispose();
  });

  it('shows a route that returns nothing passing the address on', async () => {
    const view = mounted(TryUrl);

    typeInto(view.host, '/products/sofa');
    await settled();

    expect(row(view.host, '/products/:slug')).toBe('passed');
    expect(row(view.host, '/*rest')).toBe('answered');
    view.dispose();
  });

  it('tries one of the ready addresses on a press', async () => {
    const view = mounted(TryUrl);
    const button = Array.from(view.host.querySelectorAll('button')).find((each) =>
      each.textContent.startsWith('/files')
    );

    button?.click();
    await settled();

    expect(row(view.host, '/files/*path')).toBe('answered');
    expect(view.host.querySelector('input')?.value).toBe(button?.textContent);
    view.dispose();
  });
});
