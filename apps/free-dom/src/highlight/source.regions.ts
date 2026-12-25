import type { Nullable } from '@reely/utils';

import type { SourceLines, SourceToken } from './source.types';

/** The text of a source line, without its colors. */
export const lineText = (line: readonly SourceToken[]): string => line.map((token) => token.content).join('');

// a marker is a comment of its own line, `// #region name` or, in CSS,
// `/* #region name */`; it ends at its own `#endregion`, past the regions inside it.
// `// #drop` stands for a line the listing drops
const markerOf = (line: readonly SourceToken[]): string | undefined =>
  /^(?:\/\/|\/\*) (#region \S+|#endregion|#drop)(?: \*\/)?$/.exec(lineText(line).trim())?.[1];

const isMarker = (line: readonly SourceToken[]): boolean => markerOf(line) !== undefined;

// how a line changes the depth of regions: a `#region` opens one, an `#endregion` closes one
const depthChange = (line: readonly SourceToken[]): number => {
  const marker = markerOf(line);
  return marker === '#endregion' ? -1 : Number(marker?.startsWith('#region') ?? false);
};

const indentOf = (text: string): number => text.length - text.trimStart().length;

// takes `width` characters of leading whitespace off a line, across as many tokens as it spans
const dedent = (line: readonly SourceToken[], width: number): SourceToken[] => {
  let left = width;
  return line.flatMap((token) => {
    const cut = Math.min(left, indentOf(token.content));
    left -= cut;
    const content = token.content.slice(cut);
    return content === '' && token.content !== '' ? [] : [{ ...token, content }];
  });
};

/** The lines between a region's markers, with the indent they share taken off. */
export const sourceRegion = (source: SourceLines, name: string): SourceLines => {
  const start = source.findIndex((line) => markerOf(line) === `#region ${name}`);
  if (start === -1) {
    return [];
  }
  const after = source.slice(start + 1);
  let depth = 1;
  const length = after.findIndex((line) => (depth += depthChange(line)) === 0);
  const region = after.slice(0, length === -1 ? undefined : length).filter((line) => !isMarker(line));
  const indents = region
    .map(lineText)
    .filter((text) => text.trim() !== '')
    .map(indentOf);
  const width = indents.length === 0 ? 0 : Math.min(...indents);
  return region.map((line) => dedent(line, width));
};

/** A whole module as its demo's listing shows it. */
export interface Listing {
  /** The lines without the region markers, which only say where the parts shown apart begin and end. */
  lines: SourceLines;
  /** The line of the file, counted from 1, that each shown line is. */
  fileLines: readonly number[];
  /** The shown lines of the `focus` region, both ends included: what the listing is about. */
  focus: Nullable<{ from: number; to: number }>;
}

export const listingOf = (source: SourceLines): Listing => {
  const fileLines = source.flatMap((line, index) => (isMarker(line) ? [] : [index + 1]));
  const lines = source.filter((line) => !isMarker(line));
  const start = source.findIndex((line) => markerOf(line) === '#region focus');
  if (start === -1) {
    return { lines, fileLines, focus: null };
  }
  let depth = 1;
  const length = source.slice(start + 1).findIndex((line) => (depth += depthChange(line)) === 0);
  const end = length === -1 ? source.length : start + 1 + length;
  const inside = fileLines.filter((line) => line > start + 1 && line <= end);
  const from = fileLines.indexOf(inside[0] ?? 0) + 1;
  return { lines, fileLines, focus: from > 0 ? { from, to: from + inside.length - 1 } : null };
};
