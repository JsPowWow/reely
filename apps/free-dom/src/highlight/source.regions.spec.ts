import { lineText, listingOf, sourceRegion } from './source.regions';

import type { SourceLines } from './source.types';

const lines = (...texts: string[]): SourceLines => texts.map((text) => [{ content: text }]);
const texts = (source: SourceLines): string[] => source.map(lineText);

const source: SourceLines = [
  [{ content: 'const machine = {' }],
  [{ content: '  // #region ready' }],
  [{ content: '  ' }, { content: 'ready', color: '#e4e7eb' }, { content: ': {' }],
  [{ content: '    on: {},' }],
  [{ content: '  },' }],
  [{ content: '' }],
  [{ content: '  // #endregion' }],
  [{ content: '};' }],
];

describe('source regions', () => {
  it('cuts the lines between a region’s markers, taking off the indent they share', () => {
    const ready = sourceRegion(source, 'ready');

    expect(texts(ready)).toEqual(['ready: {', '  on: {},', '},', '']);
    expect(ready[0]).toEqual([{ content: 'ready', color: '#e4e7eb' }, { content: ': {' }]);
  });

  it('reads the markers of CSS as well', () => {
    const css = lines('.a {}', '/* #region flip */', '.turn {', '  transform: none;', '}', '/* #endregion */');

    expect(texts(sourceRegion(css, 'flip'))).toEqual(['.turn {', '  transform: none;', '}']);
    expect(texts(listingOf(css).lines)).toEqual(['.a {}', '.turn {', '  transform: none;', '}']);
  });

  it('cuts a region around regions of its own, whole and without their markers', () => {
    const nested = lines(
      'const config = {',
      '  // #region machine',
      '  initial: 1,',
      '  // #region states',
      '  states: {},',
      '  // #endregion',
      '  on: {},',
      '  // #endregion',
      '};'
    );

    expect(texts(sourceRegion(nested, 'machine'))).toEqual(['initial: 1,', 'states: {},', 'on: {},']);
    expect(texts(sourceRegion(nested, 'states'))).toEqual(['states: {},']);
  });

  it('gives nothing for a region the source does not mark', () => {
    expect(sourceRegion(source, 'won')).toEqual([]);
  });

  it('leaves the markers out of a whole listing, keeping the file line of each shown one', () => {
    const listing = listingOf(lines('a', '// #region x', 'b', '  // #endregion', 'c'));

    expect(texts(listing.lines)).toEqual(['a', 'b', 'c']);
    expect(listing.fileLines).toEqual([1, 3, 5]);
    expect(listing.focus).toBeNull();
  });

  it('leaves dropped lines out, keeping the file line of each shown one and the depth of regions', () => {
    const dropped = lines('// #drop', '// #region focus', 'a', '  // #drop', 'b', '// #endregion', 'c');

    expect(texts(listingOf(dropped).lines)).toEqual(['a', 'b', 'c']);
    expect(listingOf(dropped).fileLines).toEqual([3, 5, 7]);
    expect(listingOf(dropped).focus).toEqual({ from: 1, to: 2 });
    expect(texts(sourceRegion(dropped, 'focus'))).toEqual(['a', 'b']);
  });

  it('names the shown lines of the `focus` region, regions inside it and all', () => {
    const listing = listingOf(
      lines('a', '// #region focus', 'b', '// #region in', 'c', '// #endregion', 'd', '// #endregion', 'e')
    );

    expect(listing.focus).toEqual({ from: 2, to: 4 });
  });
});
