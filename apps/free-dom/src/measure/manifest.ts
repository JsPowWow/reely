import { readFile } from 'node:fs/promises';

// Nx loads the Vite config, and so its plugins, to build its project graph before any package is
// built: the reely guards are not there to import yet.
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export interface Manifest {
  version: string;
  dependencies: readonly string[];
  /** The `exports` subpaths that are code (`.`, `./router`), with the declarations each names. */
  entries: readonly { readonly subpath: string; readonly types: string }[];
}

export const readManifest = async (file: string): Promise<Manifest> => {
  const manifest: unknown = JSON.parse(await readFile(file, 'utf8'));
  if (!isRecord(manifest) || typeof manifest.version !== 'string') {
    throw new Error(`${file} names no version`);
  }
  // a peer (`@reely/signals` of dommy) is used as much as a dependency
  const dependencies = [manifest.dependencies, manifest.peerDependencies].flatMap((field) =>
    isRecord(field) ? Object.keys(field) : []
  );
  const entries = Object.entries(isRecord(manifest.exports) ? manifest.exports : { '.': {} })
    .filter(([subpath]) => !subpath.endsWith('.json'))
    .map(([subpath, target]) => ({
      subpath,
      types: isRecord(target) && typeof target.types === 'string' ? target.types : './dist/index.d.ts',
    }));
  return { version: manifest.version, dependencies, entries };
};
