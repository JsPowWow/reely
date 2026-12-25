// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';

import ts from 'typescript';

import { listedSource } from './source.highlight';

const src = resolve(import.meta.dirname, '..');

/** Every module some page shows with `?highlight`. */
const shownModules = (): string[] => {
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((file) =>
    /(?<!\.spec)\.tsx?$/.test(file)
  );
  const shown = files.flatMap((file) =>
    [...readFileSync(join(src, file), 'utf8').matchAll(/from '(\.[^'\n]*\.tsx?)\?highlight'/g)].map(([, from = '']) =>
      resolve(src, dirname(file), from)
    )
  );
  return [...new Set(shown)].sort();
};

// the listings laid out as the files they stand for, and nothing else: a module no page shows is not there
const virtualRoot = resolve(src, '../__listing__/src');

const diagnose = async (modules: readonly string[]): Promise<Map<string, string[]>> => {
  const listings = new Map<string, string>();
  for (const module of modules) {
    const code = await listedSource(module, (file) => readFile(file, 'utf8'));
    const shown = code.split('\n').filter((line) => line.trim() !== '// #drop');
    listings.set(join(virtualRoot, relative(src, module)), shown.join('\n'));
  }
  const options: ts.CompilerOptions = {
    strict: true,
    noEmit: true,
    noUnusedLocals: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2024,
    lib: ['lib.es2024.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    moduleDetection: ts.ModuleDetectionKind.Force,
    jsx: ts.JsxEmit.ReactJSX,
    jsxImportSource: '@reely/dommy',
    types: [],
  };
  const host = ts.createCompilerHost(options);
  const { fileExists, readFile: read, getSourceFile } = host;
  const { directoryExists } = host;
  host.directoryExists = (directory): boolean =>
    [...listings.keys()].some((file) => file.startsWith(`${directory}/`)) || (directoryExists?.(directory) ?? false);
  host.fileExists = (file): boolean => listings.has(file) || fileExists(file);
  host.readFile = (file): string | undefined => listings.get(file) ?? read(file);
  host.getSourceFile = (file, version, ...rest): ts.SourceFile | undefined => {
    const listing = listings.get(file);
    return listing === undefined ? getSourceFile(file, version, ...rest) : ts.createSourceFile(file, listing, version);
  };
  const program = ts.createProgram([...listings.keys()], options, host);
  const problems = [...listings.keys()].map((file): [string, string[]] => [
    relative(virtualRoot, file),
    ts
      .getPreEmitDiagnostics(program, program.getSourceFile(file))
      .map(({ messageText }) => ts.flattenDiagnosticMessageText(messageText, ' ')),
  ]);
  return new Map(problems.filter(([, messages]) => messages.length > 0));
};

// what a reader still cannot paste as it is: the steps drawing the site's SVG icons, and the labs' own spec
const siteOnly = [
  'pages/evolution/steps/step1.factories.ts',
  'pages/evolution/steps/step2.jsx.tsx',
  'pages/evolution/steps/step3.components.tsx',
  '../../../labs-ignore/signals-graph/diamond.spec.ts',
];

describe('shown source', () => {
  it('type-checks on its own, away from the site', { timeout: 60_000 }, async () => {
    const problems = await diagnose(shownModules());

    for (const module of siteOnly) {
      expect(problems.delete(module), module).toBe(true);
    }
    expect(Object.fromEntries(problems)).toEqual({});
  });
});
