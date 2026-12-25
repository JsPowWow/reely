import { basename, resolve } from 'node:path';

import { MagicString } from 'magic-string';
import { parseAst, Visitor } from 'vite';

import type { ESTree, Plugin } from 'vite';

const demoModule =
  /\/src\/pages\/(?:evolution\/steps|docs\/demos|dommy\/examples|package\/demos|labs\/demos)\/[^?]+\.tsx?$/;
// beside the demos, but shown in no listing
const unlisted = /(?:\.spec\.tsx?|\/dml\.examples\.tsx|\/router\/(?:frame|vanilla\.dom)\.ts)$/;

/** A module that runs in a `MutationMeter` and is listed beside it. */
export const isDemoModule = (id: string): boolean => demoModule.test(id) && !unlisted.test(id);

interface Factory {
  /** Where the props are among the arguments: `el` takes its tag first. */
  props: number;
}

const factoriesOf = ({ body }: ESTree.Program): Map<string, Factory> => {
  const factories = new Map<string, Factory>();
  for (const statement of body) {
    if (statement.type !== 'ImportDeclaration' || statement.importKind === 'type') {
      continue;
    }
    const from = statement.source.value;
    for (const specifier of statement.specifiers) {
      if (specifier.type !== 'ImportSpecifier' || specifier.imported.type !== 'Identifier') {
        continue;
      }
      const { name } = specifier.imported;
      // every lowercase import of dommy: the tag factories, and calls like `signal` that `at` passes through
      if (from === '@reely/dommy' && /^[a-z]/.test(name)) {
        factories.set(specifier.local.name, { props: 0 });
      } else if (from.endsWith('/vanilla.dom') && name === 'el') {
        factories.set(specifier.local.name, { props: 1 });
      }
    }
  }
  return factories;
};

const registry = resolve(import.meta.dirname, 'element.origins');

/** The module with every element expression recording the lines of its opening tag; `null` with none. */
export const addOrigins = (
  code: string,
  id: string
): { code: string; map: ReturnType<MagicString['generateMap']> } | null => {
  const program = parseAst(code, { lang: id.endsWith('.tsx') ? 'tsx' : 'ts' });
  const factories = factoriesOf(program);
  const output = new MagicString(code);
  const lineOf = (offset: number): number => code.slice(0, offset).split('\n').length;
  const children = new Set<number>();
  let wrapped = false;

  const wrap = ({ start, end }: ESTree.Span, to: number, child = false): void => {
    // `appendLeft` and `prependRight` keep the wraps of touching and nested nodes apart
    output.prependRight(start, child ? '{__at(' : '__at(');
    output.appendLeft(end, `, __src, ${lineOf(start)}, ${lineOf(to)})${child ? '}' : ''}`);
    wrapped = true;
  };
  const noteChildren = ({ children: nodes }: ESTree.JSXElement | ESTree.JSXFragment): void => {
    nodes.forEach((node) => node.type === 'JSXElement' && children.add(node.start));
  };

  new Visitor({
    JSXFragment: noteChildren,
    JSXElement: (element): void => {
      noteChildren(element);
      const { name, end } = element.openingElement;
      if (name.type === 'JSXIdentifier' && /^[a-z]/.test(name.name)) {
        wrap(element, end, children.has(element.start));
      }
    },
    CallExpression: (call): void => {
      const factory = call.callee.type === 'Identifier' ? factories.get(call.callee.name) : undefined;
      if (factory) {
        const props = call.arguments[factory.props];
        // without props, a call ends on the line that says what it makes: its own, or `el`'s tag
        const named = factory.props === 0 ? call.start : call.arguments[0]?.end ?? call.start;
        wrap(call, props?.type === 'ObjectExpression' ? props.end : named);
      }
    },
  }).visit(program);

  if (!wrapped) {
    return null;
  }
  output.prepend(`import { at as __at } from '${registry}';\nimport __src from './${basename(id)}?highlight';\n`);
  return { code: output.toString(), map: output.generateMap({ hires: true, source: id, includeContent: true }) };
};

/**
 * Vite plugin: the elements of the demo modules remember the lines that made them, so a listing
 * can light them.
 */
export const sourceOrigins = (): Plugin => ({
  name: 'free-dom:source-origins',
  enforce: 'pre',
  transform(code, id): ReturnType<typeof addOrigins> {
    return isDemoModule(id) ? addOrigins(code, id) : null;
  },
});
