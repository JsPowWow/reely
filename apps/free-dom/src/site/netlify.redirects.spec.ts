import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const redirects = readFileSync(resolve(__dirname, '../../netlify.toml'), 'utf8')
  .split('[[redirects]]')
  .slice(1)
  .map((block) => Object.fromEntries(block.split('\n').map((line) => line.replaceAll('"', '').split(' = '))));

describe('netlify redirects', () => {
  it('answers a missing asset with 404, before the single-page catch-all would answer it with the page', () => {
    const from = redirects.map((redirect) => redirect['from']);

    expect(redirects[from.indexOf('/assets/*')]?.['status']).toBe('404');
    expect(from.indexOf('/assets/*')).toBeGreaterThanOrEqual(0);
    expect(from.indexOf('/assets/*')).toBeLessThan(from.indexOf('/*'));
  });

  it('answers an address that is no page with 404: every page is a file, served before this rule', () => {
    const catchAll = redirects.find((redirect) => redirect['from'] === '/*');

    expect(catchAll).toMatchObject({ to: '/404.html', status: '404' });
    expect(catchAll?.['force']).toBeUndefined();
  });
});
