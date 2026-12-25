import type { MagicString } from 'magic-string';
import type { ESTree } from 'vite';

/** The line that stands for a dropped one, so the lines shown keep their numbers in the file. */
export const droppedLine = '// #drop';

/** A module being rewritten in place: inner nodes first, so a node's text holds what its parts became. */
export interface Rewrite {
  readonly code: string;
  readonly output: MagicString;
}

export const textOf = ({ output }: Rewrite, { start, end }: ESTree.Span): string => output.slice(start, end);

export const write = ({ output }: Rewrite, { start, end }: ESTree.Span, content: string): void => {
  output.overwrite(start, end, content);
};

export const newlines = (text: string): number => text.split('\n').length - 1;

// no `@reely/*` here: the Vite config loads this file before any package is built
export const stringOf = (node: ESTree.Node): string | undefined =>
  node.type === 'Literal' && /^['"]/.test(node.raw ?? '') ? String(node.value) : undefined;
