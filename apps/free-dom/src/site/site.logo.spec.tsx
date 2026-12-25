import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { mounted } from '../testing/dom.testing';
import { Logo, logoGlyphs } from './site.logo';

const brand = resolve(import.meta.dirname, '../../public/brand');
const files = readdirSync(brand).filter((name) => name.endsWith('.svg'));

describe('the logo', () => {
  it('draws reely on five tiles, the first lit, hidden from the reader whose link names it', () => {
    const logo = mounted(() => <Logo />);
    const svg = logo.host.querySelector('svg');
    const strokes = Array.from(logo.host.querySelectorAll('path[stroke]'), (path) => path.getAttribute('d'));

    expect(svg?.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(strokes).toEqual([logoGlyphs.r, logoGlyphs.e, logoGlyphs.e, logoGlyphs.l, logoGlyphs.y]);
    expect(logo.host.querySelector('rect')?.getAttribute('fill')).toBe('#e9b90c');
    logo.dispose();
  });

  it('is the same drawing as the files handed to others, each named reely', () => {
    expect(files).toEqual(
      expect.arrayContaining([
        'reely-mark.svg',
        'reely-horizontal-dark.svg',
        'reely-horizontal-light.svg',
        'reely-stacked-dark.svg',
        'reely-stacked-light.svg',
        'reely-banner-dark.svg',
        'reely-banner-light.svg',
      ])
    );
    for (const name of files) {
      const svg = readFileSync(resolve(brand, name), 'utf8');
      expect(svg).toContain('aria-label="reely"');
      expect(svg).toContain(logoGlyphs.r);
      expect(svg).not.toMatch(/<text|font-family|@font-face/);
    }
  });
});
