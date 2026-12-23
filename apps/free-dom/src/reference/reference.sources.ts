import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';

import ts from 'typescript';

const repo = 'https://github.com/JsPowWow/reely/blob/main/packages';
// private packages whose declarations a published package inlines
const inlined = ['utils', 'logger'];

interface Place {
  file: string;
  line: number;
  exported: boolean;
}

const declaredNames = (statement: ts.Statement): readonly ts.Node[] => {
  if (ts.isVariableStatement(statement)) {
    return statement.declarationList.declarations.map((declaration) => declaration.name);
  }
  const named =
    ts.isFunctionDeclaration(statement) ||
    ts.isClassDeclaration(statement) ||
    ts.isInterfaceDeclaration(statement) ||
    ts.isTypeAliasDeclaration(statement) ||
    ts.isEnumDeclaration(statement) ||
    ts.isModuleDeclaration(statement);
  return named && statement.name ? [statement.name] : [];
};

const placesOf = async (srcDir: string): Promise<ReadonlyMap<string, Place>> => {
  const files = await readdir(srcDir, { recursive: true }).catch((): string[] => []);
  const places = new Map<string, Place>();
  for (const file of files.filter((name) => /\.tsx?$/.test(name) && !/\.(spec|test)\./.test(name)).sort()) {
    const path = join(srcDir, file);
    const source = ts.createSourceFile(path, await readFile(path, 'utf8'), ts.ScriptTarget.Latest, true);
    for (const statement of source.statements) {
      const exported = ts.canHaveModifiers(statement)
        ? (ts.getModifiers(statement) ?? []).some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
        : false;
      for (const name of declaredNames(statement)) {
        const known = places.get(name.getText());
        if (!known || (exported && !known.exported)) {
          const line = source.getLineAndCharacterOfPosition(name.getStart()).line + 1;
          places.set(name.getText(), { file: relative(srcDir, path), line, exported });
        }
      }
    }
  }
  return places;
};

/**
 * The GitHub address of the source that declares one of `names` in the package `dir`; its index when
 * none does. A name has two where the published types rename a declaration (`stop_2 as stop`).
 */
export const sourceLinks = (packagesDir: string): ((dir: string, names: readonly string[]) => Promise<string>) => {
  const read = new Map<string, Promise<ReadonlyMap<string, Place>>>();
  const places = (dir: string): Promise<ReadonlyMap<string, Place>> => {
    const known = read.get(dir) ?? placesOf(join(packagesDir, dir, 'src'));
    read.set(dir, known);
    return known;
  };
  return async (dir, names) => {
    for (const candidate of [dir, ...inlined]) {
      const known = await places(candidate);
      const place = names.map((name) => known.get(name)).find((found) => found !== undefined);
      if (place) {
        return `${repo}/${candidate}/src/${place.file}#L${place.line}`;
      }
    }
    return `${repo}/${dir}/src/index.ts`;
  };
};
