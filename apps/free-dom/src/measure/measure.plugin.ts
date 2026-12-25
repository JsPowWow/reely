import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

import { build } from 'esbuild';

import { readManifest } from './manifest.ts';

import type { Plugin } from 'vite';

/** What the site says of a package, read from the repo when the site is built. */
export interface PackageFacts {
  readonly version: string;
  /** Everything its entries export, with the reely packages it uses, minified and gzipped. */
  readonly gzipBytes: number;
  /** The other reely packages it depends on or takes as peers, by directory name. */
  readonly uses: readonly string[];
  /** Its runtime dependencies from outside reely, by package name. */
  readonly outside: readonly string[];
}

const scope = '@reely/';

/** Bundles `code` as an app would, from the packages built in the repo: minified, gzipped bytes. */
export const gzipOf = async (code: string, resolveDir: string): Promise<number> => {
  const { outputFiles } = await build({
    stdin: { contents: code, resolveDir, loader: 'ts' },
    bundle: true,
    format: 'esm',
    minify: true,
    write: false,
    logLevel: 'error',
  });
  return gzipSync(outputFiles.map((file) => file.text).join('')).length;
};

export const factsOf = async (packagesDir: string, dir: string): Promise<PackageFacts> => {
  const { version, dependencies, entries } = await readManifest(join(packagesDir, dir, 'package.json'));
  const specifiers = entries.map(({ subpath }) => `${scope}${dir}${subpath.slice(1)}`);
  // a namespace per entry keeps all of it, and entries that export the same names do not clash
  const everything = specifiers.map((specifier, index) => `export * as entry${index} from '${specifier}';`).join('\n');
  return {
    version,
    gzipBytes: await gzipOf(everything, packagesDir),
    uses: dependencies.filter((name) => name.startsWith(scope)).map((name) => name.slice(scope.length)),
    outside: dependencies.filter((name) => !name.startsWith(scope)),
  };
};

const moduleId = 'virtual:measures';
const resolvedId = `\0${moduleId}`;

/**
 * Vite plugin: `virtual:measures` holds the facts of each package (`packages`) and the size of each
 * bundle (`bundles`), measured from the packages built in the repo, so no figure is typed by hand.
 */
export const measures = ({
  packagesDir,
  packages,
  bundles,
}: {
  packagesDir: string;
  packages: readonly string[];
  bundles: Readonly<Record<string, string>>;
}): Plugin => ({
  name: 'free-dom:measures',
  resolveId: (id): string | null => (id === moduleId ? resolvedId : null),
  async load(id): Promise<string | null> {
    if (id !== resolvedId) {
      return null;
    }
    const facts = await Promise.all(packages.map(async (dir) => [dir, await factsOf(packagesDir, dir)] as const));
    const sizes = await Promise.all(
      Object.entries(bundles).map(async ([name, code]) => [name, await gzipOf(code, packagesDir)] as const)
    );
    return [
      `export const packages = ${JSON.stringify(Object.fromEntries(facts))};`,
      `export const bundles = ${JSON.stringify(Object.fromEntries(sizes))};`,
    ].join('\n');
  },
});
