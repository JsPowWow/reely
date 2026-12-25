import { MagicString } from 'magic-string';
import { parseAst, Visitor } from 'vite';

import { droppedLine, newlines, stringOf, textOf, write } from './source.rewrite.ts';
import { writeWord } from './source.words.ts';

import type { Rewrite } from './source.rewrite';
import type { ESTree } from 'vite';

type Handlers = ConstructorParameters<typeof Visitor>[0];

/** What a module imports that the rewrite is about. */
interface Imports {
  /** The names of its stylesheets. */
  readonly styles: ReadonlySet<string>;
  /** The site's words it uses: their local names, to the names they are exported by. */
  readonly words: ReadonlyMap<string, string>;
  /** Calls whose arguments may be plain strings: the tag factories, dommy's and the router demos' `el`. */
  readonly factories: ReadonlySet<string>;
}

// the site's language is English to a reader: `say` gives it, and so does the listing's `locale`
const isPlumbing = (from: string): boolean =>
  from.endsWith('/demo.words') || from.endsWith('/i18n/locale') || from.endsWith('.module.css');

// the helpers the router's vanilla demos share, listed after each demo that imports them
const isHelper = (from: string): boolean => /^\.\/(?:frame|vanilla\.dom)$/.test(from);

// `follow` without the languages it follows, on the line that imported it
const follow = 'const follow = <N extends Node>(node: N, write: (node: N) => void): N => (write(node), node);';

const isFactory = (from: string, name: string): boolean =>
  (from === '@reely/dommy' && /^[a-z]/.test(name)) || (from.endsWith('/vanilla.dom') && name === 'el');

// the lines of an import, and the blank one after it
const drop = ({ code, output }: Rewrite, { start, end, specifiers }: ESTree.ImportDeclaration): void => {
  const from = code.lastIndexOf('\n', start) + 1;
  const lineEnd = code.indexOf('\n', end);
  const last = lineEnd === -1 ? code.length : lineEnd;
  const blank = /^\n[ \t\r]*(?=\n)/.exec(code.slice(last));
  const to = last + (blank?.[0].length ?? 0);
  // `follow` is written where it was imported; everything else just goes
  const first = specifiers.some(({ local }) => local.name === 'follow') ? follow : droppedLine;
  const dropped = code
    .slice(from, to)
    .split('\n')
    .map((_, index) => (index === 0 ? first : droppedLine));
  output.overwrite(from, to, dropped.join('\n'));
};

const dropPlumbing = (rewrite: Rewrite, { body }: ESTree.Program): Imports => {
  const styles = new Set<string>();
  const words = new Map<string, string>();
  const factories = new Set<string>();
  for (const statement of body) {
    if (statement.type !== 'ImportDeclaration') {
      continue;
    }
    const from = statement.source.value;
    for (const specifier of statement.specifiers) {
      const { name } = specifier.local;
      if (isFactory(from, name)) {
        factories.add(name);
      } else if (from.endsWith('.module.css')) {
        styles.add(name);
      } else if (isPlumbing(from) && specifier.type === 'ImportSpecifier' && specifier.imported.type === 'Identifier') {
        words.set(name, specifier.imported.name);
      }
    }
    if (isPlumbing(from) || isHelper(from)) {
      drop(rewrite, statement);
    }
  }
  return { styles, words, factories };
};

const wordHandlers = (rewrite: Rewrite, { words, factories }: Imports): Handlers => {
  // a `t` called where it stands: what it gives is the word itself
  const invoked = new Set<ESTree.Node>();
  const isInvoked = ({ callee, arguments: args }: ESTree.CallExpression): boolean =>
    args.length === 0 &&
    callee.type === 'CallExpression' &&
    callee.callee.type === 'Identifier' &&
    words.get(callee.callee.name) === 't';
  // what reaching into a string would change its meaning, unless wrapped
  const tight = new Set<number>();
  const holds = (node: ESTree.Node): void => {
    tight.add(node.start);
  };
  // where a plain string does for a word
  const plain = new Set<number>();
  const takesString = (node: ESTree.Node | ESTree.JSXExpression): void => {
    plain.add(node.start);
    if (node.type === 'ObjectExpression') {
      node.properties.forEach((property) => property.type === 'Property' && takesString(property.value));
    }
  };
  const takeChildren = ({ children }: ESTree.JSXElement | ESTree.JSXFragment): void => {
    children.forEach((child) => child.type === 'JSXExpressionContainer' && takesString(child.expression));
  };
  const takeProps = ({ openingElement: { name, attributes } }: ESTree.JSXElement): void => {
    // a component's prop may want the getter itself
    if (name.type !== 'JSXIdentifier' || !/^[a-z]/.test(name.name)) {
      return;
    }
    for (const attribute of attributes) {
      if (attribute.type === 'JSXAttribute' && attribute.value?.type === 'JSXExpressionContainer') {
        takesString(attribute.value.expression);
      }
    }
  };

  return {
    CallExpression: (call): void => {
      if (isInvoked(call)) {
        invoked.add(call.callee);
      }
      if (call.callee.type === 'Identifier' && factories.has(call.callee.name)) {
        call.arguments.forEach((argument) => argument.type !== 'SpreadElement' && takesString(argument));
      }
    },
    'CallExpression:exit': (call): void => {
      const name = call.callee.type === 'Identifier' ? words.get(call.callee.name) : undefined;
      if (invoked.has(call.callee)) {
        write(rewrite, { start: call.callee.end, end: call.end }, '');
      } else if (name !== undefined) {
        const word = invoked.has(call) ? { name: 'say', plain: true } : { name, plain: plain.has(call.start) };
        writeWord(rewrite, call, { ...word, tight: tight.has(call.start) });
      }
    },
    JSXElement: (element): void => {
      takeChildren(element);
      takeProps(element);
    },
    JSXFragment: takeChildren,
    BinaryExpression: ({ left, right }): void => {
      holds(left);
      holds(right);
    },
    LogicalExpression: ({ left, right }): void => {
      holds(left);
      holds(right);
    },
    UnaryExpression: ({ argument }): void => holds(argument),
    ConditionalExpression: ({ test }): void => holds(test),
    MemberExpression: ({ object }): void => holds(object),
  };
};

// a word without values that is a JSX child, to be written without its braces
const literalChild = (node: ESTree.JSXChild, words: Imports['words']): string | undefined => {
  if (node.type !== 'JSXExpressionContainer' || node.expression.type !== 'CallExpression') {
    return undefined;
  }
  const { callee, arguments: args } = node.expression;
  const name = callee.type === 'Identifier' ? words.get(callee.name) : undefined;
  const [first] = args;
  const spoken = (name === 't' || name === 'say') && args.length === 1;
  return spoken && first && first.type !== 'SpreadElement' ? stringOf(first) : undefined;
};

const bareChildren = (
  rewrite: Rewrite,
  { children }: ESTree.JSXElement | ESTree.JSXFragment,
  words: Imports['words']
): void => {
  const literals = children.map((child) => literalChild(child, words));
  // two words on lines of their own are two texts; bare, JSX would join them with a space
  const apart = (index: number, step: 1 | -1): boolean => {
    const between = children[index + step];
    return between?.type === 'JSXText' && between.value.includes('\n') && literals[index + 2 * step] !== undefined;
  };
  children.forEach((child, index) => {
    const value = literals[index];
    const sameAsText = value !== undefined && value === value.trim() && !/[{}<>&]/.test(value);
    if (sameAsText && newlines(textOf(rewrite, child)) === 0 && !apart(index, -1) && !apart(index, 1)) {
      write(rewrite, child, value);
    }
  });
};

const isStylesheetMember = (node: ESTree.Node, styles: Imports['styles']): node is ESTree.MemberExpression =>
  node.type === 'MemberExpression' && node.object.type === 'Identifier' && styles.has(node.object.name);

const stylesheetClass = (node: ESTree.Node, styles: Imports['styles']): string | undefined =>
  isStylesheetMember(node, styles) && !node.computed && node.property.type === 'Identifier'
    ? node.property.name
    : undefined;

// classes and words among a template's placeholders become its own text
const flatten = (rewrite: Rewrite, template: ESTree.TemplateLiteral, styles: Imports['styles']): void => {
  const named = template.expressions.map(
    (expression) => stylesheetClass(expression, styles) ?? /^'([^'"\\`$]*)'$/.exec(textOf(rewrite, expression))?.[1]
  );
  if (named.every((name) => name === undefined)) {
    return;
  }
  const parts = template.quasis.map((quasi, index) => {
    const expression = template.expressions[index];
    const inside = expression && (named[index] ?? ['${', textOf(rewrite, expression), '}'].join(''));
    return `${quasi.value.raw}${inside ?? ''}`;
  });
  const joined = parts.join('');
  const quote = named.includes(undefined) || /['\n]/.test(joined) ? '`' : "'";
  write(rewrite, template, `${quote}${joined}${quote}`);
};

// the braces go: JSX text for a child, a plain string for an attribute
const markupHandlers = (rewrite: Rewrite, { styles, words }: Imports): Handlers => ({
  'MemberExpression:exit': (member): void => {
    if (member.object.type === 'Identifier' && words.get(member.object.name) === 'locale') {
      write(rewrite, member, "'en'");
      return;
    }
    const name = stylesheetClass(member, styles);
    if (name !== undefined) {
      write(rewrite, member, `'${name}'`);
    } else if (member.computed && isStylesheetMember(member, styles)) {
      // a class chosen by name is that name
      write(rewrite, member, textOf(rewrite, member.property));
    }
  },
  'TemplateLiteral:exit': (template): void => flatten(rewrite, template, styles),
  'JSXExpressionContainer:exit': (container): void => {
    const written = textOf(rewrite, { start: container.start + 1, end: container.end - 1 });
    if (rewrite.code[container.start - 1] === '=' && /^'[^'\\]*'$/.test(written)) {
      write(rewrite, container, written);
    }
  },
  'JSXElement:exit': (element): void => bareChildren(rewrite, element, words),
  'JSXFragment:exit': (fragment): void => bareChildren(rewrite, fragment, words),
  TSTypeReference: ({ typeName }): void => {
    if (typeName.type === 'Identifier' && words.get(typeName.name) === 'DemoWord') {
      write(rewrite, typeName, 'string');
    }
  },
});

/** The helpers next to a module that it imports, by file name. */
export const helpersOf = (code: string, lang: 'ts' | 'tsx'): string[] =>
  parseAst(code, { lang }).body.flatMap((statement) =>
    statement.type === 'ImportDeclaration' && isHelper(statement.source.value)
      ? [`${statement.source.value.slice('./'.length)}.ts`]
      : []
  );

/**
 * A demo module as a reader can paste it into a project of their own: without the site's words and
 * stylesheets. Every line stays where it was, a dropped one as `droppedLine`.
 */
export const stripPlumbing = (code: string, lang: 'ts' | 'tsx'): string => {
  const program = parseAst(code, { lang });
  const rewrite = { code, output: new MagicString(code) };
  const imports = dropPlumbing(rewrite, program);
  // one walk: a node is read after its parts were written, and never after what holds it was
  new Visitor({ ...wordHandlers(rewrite, imports), ...markupHandlers(rewrite, imports) }).visit(program);
  return rewrite.output.toString();
};
