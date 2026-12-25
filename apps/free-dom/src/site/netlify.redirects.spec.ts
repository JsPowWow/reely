import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { sitePages } from './site.pages';

const redirects = readFileSync(resolve(__dirname, '../../netlify.toml'), 'utf8')
  .split('[[redirects]]')
  .slice(1)
  .map((block) => Object.fromEntries(block.split('\n').map((line) => line.replaceAll('"', '').split(' = '))));

describe('netlify headers', () => {
  it('lets a browser keep a hashed asset for a year, and no other file', () => {
    const headers = readFileSync(resolve(__dirname, '../../netlify.toml'), 'utf8').split('[[headers]]').slice(1);

    expect(headers).toHaveLength(1);
    expect(headers[0]).toContain('for = "/assets/*"');
    expect(headers[0]).toContain('Cache-Control = "public, max-age=31536000, immutable"');
  });
});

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

  it('moves an old address to a page the site has', () => {
    const paths = new Set(sitePages.map(({ path }) => path));
    const moved = redirects.filter((redirect) => redirect['status'] === '301');

    expect(moved.length).toBeGreaterThan(0);
    for (const { from, to } of moved) {
      expect(paths, `${from} -> ${to}`).toContain(to?.replace('/:splat', ''));
    }
  });
});
