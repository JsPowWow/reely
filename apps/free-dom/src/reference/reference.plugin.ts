import { referencesOf } from './reference.generator.ts';

import type { Plugin } from 'vite';

const moduleId = 'virtual:reference';
const resolvedId = `\0${moduleId}`;

/**
 * Vite plugin: `virtual:reference` holds what each package exports (`references`), read from the
 * declarations of the packages built in the repo.
 */
export const reference = ({ packagesDir, packages }: { packagesDir: string; packages: readonly string[] }): Plugin => ({
  name: 'free-dom:reference',
  resolveId: (id): string | null => (id === moduleId ? resolvedId : null),
  async load(id): Promise<string | null> {
    return id === resolvedId
      ? `export const references = ${JSON.stringify(await referencesOf(packagesDir, packages))};`
      : null;
  },
});
