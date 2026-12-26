import { join, relative, sep } from 'node:path';

import ts from 'typescript';

import { readManifest } from '../measure/manifest.ts';
import { sourceLinks } from './reference.sources.ts';

/** One name a package exports, as the site's reference shows it. */
export interface ReferenceEntry {
  readonly name: string;
  readonly kind: 'value' | 'type';
  /** Its declarations in the published types, one per overload. */
  readonly signatures: readonly string[];
  /** The first paragraph of its JSDoc, or nothing. */
  readonly summary: string;
  readonly deprecated: boolean;
  /** Its declaration on GitHub. */
  readonly source: string;
  /** The subpath it is imported from: `''` for the package itself, `/router`. */
  readonly entry: string;
  /** The type alias a constant such as `div: Factory<'div'>` shares with its siblings, or nothing. */
  readonly family: string;
}

const printer = ts.createPrinter({ removeComments: true, newLine: ts.NewLineKind.LineFeed });

// A bundler renames an import whose name its own file declares too (`Routes as Routes_2`): a consumer
// knows it only by its module and its own name.
const unaliased = (text: string, source: ts.SourceFile): string => {
  let written = text;
  for (const statement of source.statements.filter(ts.isImportDeclaration)) {
    const bindings = statement.importClause?.namedBindings;
    const elements = bindings && ts.isNamedImports(bindings) ? bindings.elements : [];
    for (const { name, propertyName } of elements) {
      if (propertyName) {
        const own = `import(${statement.moduleSpecifier.getText(source)}).${propertyName.text}`;
        written = written.replace(new RegExp(`\\b${name.text}\\b`, 'g'), own);
      }
    }
  }
  return written;
};

const print = (node: ts.Node, source: ts.SourceFile): string =>
  unaliased(printer.printNode(ts.EmitHint.Unspecified, node, source), source)
    .replace(/^(export )?(declare )?/, '')
    .replace(/^( {4})+/gm, (indent) => '  '.repeat(indent.length / 4))
    .replace(/;$/, '');

const call = (name: string, node: ts.SignatureDeclaration, source: ts.SourceFile): string =>
  print(
    ts.factory.createMethodSignature(undefined, name, undefined, node.typeParameters, node.parameters, node.type),
    source
  );

const isPrivate = (member: ts.ClassElement): boolean =>
  (member.name !== undefined && ts.isPrivateIdentifier(member.name)) ||
  (ts.canHaveModifiers(member) &&
    (ts.getModifiers(member) ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.PrivateKeyword));

const signatureOf = (name: string, declaration: ts.Declaration): string => {
  const source = declaration.getSourceFile();
  if (ts.isFunctionDeclaration(declaration)) {
    return call(name, declaration, source);
  }
  if (ts.isVariableDeclaration(declaration) && declaration.type) {
    return ts.isFunctionTypeNode(declaration.type)
      ? call(name, declaration.type, source)
      : `const ${name}: ${print(declaration.type, source)}`;
  }
  if (ts.isClassDeclaration(declaration)) {
    return print(
      ts.factory.updateClassDeclaration(
        declaration,
        ts.getModifiers(declaration),
        declaration.name,
        declaration.typeParameters,
        declaration.heritageClauses,
        declaration.members.filter((member) => !isPrivate(member))
      ),
      source
    );
  }
  return print(declaration, source);
};

const familyOf = (name: string, declaration: ts.Declaration): ts.EntityName | undefined => {
  if (!ts.isVariableDeclaration(declaration) || !declaration.type || !ts.isTypeReferenceNode(declaration.type)) {
    return undefined;
  }
  const [argument, ...others] = declaration.type.typeArguments ?? [];
  // a tag that is a reserved word takes a trailing underscore: `var_`
  const namesItself =
    others.length === 0 &&
    argument !== undefined &&
    ts.isLiteralTypeNode(argument) &&
    ts.isStringLiteral(argument.literal) &&
    argument.literal.text === name.replace(/_$/, '');
  return namesItself ? declaration.type.typeName : undefined;
};

const resolved = (checker: ts.TypeChecker, symbol: ts.Symbol): ts.Symbol =>
  symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;

const summaryOf = (checker: ts.TypeChecker, symbol: ts.Symbol): string =>
  symbol
    .getDocumentationComment(checker)
    // `{@link name}` reads as the name
    .filter((part) => part.kind !== 'link')
    .map((part) => part.text)
    .join('')
    .split(/\n\s*\n/)[0]
    ?.replace(/\s+/g, ' ')
    .trim() ?? '';

interface Exported {
  entry: string;
  symbol: ts.Symbol;
}

/**
 * What each package in `dirs` exports through its entries, read from the declarations it publishes
 * (`dist`, so the packages are built first): values before types, each by name.
 */
export const referencesOf = async (
  packagesDir: string,
  dirs: readonly string[]
): Promise<Readonly<Record<string, readonly ReferenceEntry[]>>> => {
  const packages = await Promise.all(
    dirs.map(async (dir) => {
      const { entries } = await readManifest(join(packagesDir, dir, 'package.json'));
      return { dir, entries: entries.map((entry) => ({ ...entry, file: join(packagesDir, dir, entry.types) })) };
    })
  );
  const program = ts.createProgram({
    rootNames: packages.flatMap(({ entries }) => entries.map(({ file }) => file)),
    options: {
      lib: ['lib.es2024.d.ts', 'lib.dom.d.ts'],
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      noEmit: true,
      skipLibCheck: true,
      types: [],
    },
  });
  const checker = program.getTypeChecker();
  const sourceOf = sourceLinks(packagesDir);

  const exportedBy = (entries: (typeof packages)[number]['entries']): ReadonlyMap<string, Exported> => {
    const exported = new Map<string, Exported>();
    for (const { subpath, file } of entries) {
      const source = program.getSourceFile(file);
      const module = source && checker.getSymbolAtLocation(source);
      if (!module) {
        throw new Error(`${file} declares no module: build the packages first`);
      }
      for (const symbol of checker.getExportsOfModule(module)) {
        if (!exported.has(symbol.name)) {
          exported.set(symbol.name, { entry: subpath.slice(1), symbol: resolved(checker, symbol) });
        }
      }
    }
    return exported;
  };

  const entryOf = async (dir: string, name: string, { entry, symbol }: Exported): Promise<ReferenceEntry> => {
    const declarations = symbol.declarations ?? [];
    const [first] = declarations;
    if (!first) {
      throw new Error(`${name} of ${dir} has no declaration`);
    }
    const family = familyOf(name, first);
    const familySymbol = family && checker.getSymbolAtLocation(family);
    // the package that declares it, which for a re-export is not the one exporting it
    const home = relative(packagesDir, first.getSourceFile().fileName).split(sep)[0] ?? dir;
    return {
      name,
      kind: symbol.flags & ts.SymbolFlags.Value ? 'value' : 'type',
      signatures: declarations.map((declaration) => signatureOf(name, declaration)),
      summary: summaryOf(checker, symbol) || (familySymbol ? summaryOf(checker, resolved(checker, familySymbol)) : ''),
      deprecated: symbol.getJsDocTags(checker).some((tag) => tag.name === 'deprecated'),
      source: await sourceOf(home, [name, symbol.name]),
      entry,
      family: family?.getText() ?? '',
    };
  };

  const referenceOf = async ({ dir, entries }: (typeof packages)[number]): Promise<readonly ReferenceEntry[]> => {
    const all = await Promise.all([...exportedBy(entries)].map(([name, exported]) => entryOf(dir, name, exported)));
    return all.sort((a, b) => b.kind.localeCompare(a.kind) || a.name.localeCompare(b.name, 'en'));
  };

  return Object.fromEntries(await Promise.all(packages.map(async (one) => [one.dir, await referenceOf(one)] as const)));
};
