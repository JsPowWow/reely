import { droppedLine, newlines, stringOf, textOf, write } from './source.rewrite.ts';

import type { Rewrite } from './source.rewrite';
import type { ESTree } from 'vite';

/** What a call to one of the site's words is, where it stands. */
export interface WordCall {
  /** The name the words module exports it by. */
  readonly name: string;
  /** A plain string will do here: a child, a tag's prop or a factory's argument. */
  readonly plain: boolean;
  /** Something reaches into the value: a member, an operator. */
  readonly tight: boolean;
}

const placeholder = (expression: string): string => `\${${expression}}`;

const quoted = (text: string): string => `\`${text}\``;

const escapeTemplate = (text: string): string => text.replace(/\\|`|\$\{/g, '\\$&');

// how a value reads inside a template: a string, a number or a template is its own text there
const inTemplate = (rewritten: string, isTemplate: boolean): string => {
  if (isTemplate || /^'[^'\\`$]*'$/.test(rewritten)) {
    return rewritten.slice(1, -1);
  }
  return /^\d+$/.test(rewritten) ? rewritten : placeholder(rewritten);
};

const valuesOf = (rewrite: Rewrite, node: ESTree.Argument): Map<string, string> => {
  const values = new Map<string, string>();
  for (const property of node.type === 'ObjectExpression' ? node.properties : []) {
    if (property.type !== 'Property' || property.key.type !== 'Identifier') {
      continue;
    }
    const rewritten = property.shorthand ? property.key.name : textOf(rewrite, property.value);
    const isTemplate = property.value.type === 'TemplateLiteral' && rewritten.startsWith('`');
    values.set(property.key.name, inTemplate(rewritten, isTemplate));
  }
  return values;
};

const fill = (template: string, values: ReadonlyMap<string, string>): string =>
  quoted(
    template
      .split(/\{(\w+)\}/)
      .map((part, index) => (index % 2 === 0 ? escapeTemplate(part) : values.get(part) ?? `{${part}}`))
      .join('')
  );

// the English of a word: a literal, a choice between literals, or data as it is
const english = (rewrite: Rewrite, node: ESTree.Expression, values?: ReadonlyMap<string, string>): string => {
  const literal = stringOf(node);
  if (values && literal !== undefined) {
    return fill(literal, values);
  }
  if (values && node.type === 'ConditionalExpression') {
    write(rewrite, node.consequent, english(rewrite, node.consequent, values));
    write(rewrite, node.alternate, english(rewrite, node.alternate, values));
  }
  return textOf(rewrite, node);
};

// a getter where `t` gave one and a string would not do; a node where `word` did
const shaped = ({ name, plain }: WordCall, bound: boolean, value: string): string => {
  if (name === 't' && (bound || !plain)) {
    return `() => ${value}`;
  }
  return (name === 'word' || name === 'wordName') && !plain ? `new Text(${value})` : value;
};

// a string, a name or a member of one: nothing around it can split it
const isPrimary = (expression: string): boolean =>
  /^(?:'[^']*'|"[^"]*"|`[^`]*`)$/.test(expression) || /^[\w$]+(?:\.[\w$]+|\(\)|\[[^\]]*\])*$/.test(expression);

const indentAt = (code: string, offset: number): number => {
  const line = code.slice(code.lastIndexOf('\n', offset) + 1);
  return line.length - line.trimStart().length;
};

/** Writes `result` for a call that spanned lines, on as many lines as it had. */
const spread = (
  rewrite: Rewrite,
  call: ESTree.CallExpression,
  first: ESTree.Expression,
  result: string,
  grouped: boolean
): void => {
  const { code } = rewrite;
  const whole = newlines(code.slice(call.start, call.end));
  const opening = code.slice(code.lastIndexOf('\n', call.start) + 1, call.start);
  // a call that opens its line leaves the lines it no longer needs above what it wrote
  if (/^[ \t]*$/.test(opening)) {
    // as far in as the call was, not as far as its argument
    const inset = indentAt(code, first.start) - opening.length;
    const lines = inset > 0 ? result.replace(new RegExp(`\n {${inset}}`, 'g'), '\n') : result;
    const above = `${droppedLine}\n`.repeat(whole - newlines(lines));
    const indent = above && opening;
    write(rewrite, call, [above, indent, grouped ? `(${lines})` : lines].join(''));
    return;
  }
  // elsewhere in parentheses, so a line break after `return` or `=>` ends nothing
  const before = code.slice(code.indexOf('(', call.callee.end) + 1, first.start);
  const spare = whole - newlines(before) - newlines(result);
  const dropped = `\n${droppedLine}`.repeat(Math.max(spare - 1, 0));
  const close = spare > 0 ? [dropped, '\n', ' '.repeat(indentAt(code, call.end - 1))].join('') : '';
  write(rewrite, call, ['(', before, result, close, ')'].join(''));
};

/** Writes the English a call to one of the site's words stands for, in the call's place. */
export const writeWord = (rewrite: Rewrite, call: ESTree.CallExpression, word: WordCall): void => {
  const [first, second] = call.arguments;
  if (!['t', 'say', 'sayName', 'word', 'wordName'].includes(word.name) || !first || first.type === 'SpreadElement') {
    return;
  }
  const value = english(rewrite, first, second && valuesOf(rewrite, second));
  const result = shaped(word, second !== undefined, value);
  const grouped = word.tight && !isPrimary(result);
  if (newlines(rewrite.code.slice(call.start, call.end)) === 0) {
    write(rewrite, call, grouped ? `(${result})` : result);
    return;
  }
  spread(rewrite, call, first, result, grouped);
};
