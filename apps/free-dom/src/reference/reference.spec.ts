// @vitest-environment node
import { access } from 'node:fs/promises';
import { join } from 'node:path';

import { sitePackages } from '../site/site.packages';
import { referencesOf } from './reference.generator';

import type { ReferenceEntry } from './reference.generator';

const packagesDir = join(import.meta.dirname, '../../../../packages');
const sources = 'https://github.com/JsPowWow/reely/blob/main/packages/';

describe('the reference of the published packages', () => {
  let references: Readonly<Record<string, readonly ReferenceEntry[]>> = {};

  beforeAll(async () => {
    references = await referencesOf(packagesDir, sitePackages);
  }, 30_000);

  it.each(sitePackages)('says in JSDoc what every value of @reely/%s is', (name) => {
    const undocumented = references[name]?.filter((entry) => entry.kind === 'value' && entry.summary === '');

    expect(undocumented?.map((entry) => entry.name)).toEqual([]);
  });

  it.each(sitePackages)('links every export of @reely/%s to the line that declares it', async (name) => {
    const lost: string[] = [];
    for (const { name: exported, source } of references[name] ?? []) {
      const [file = '', line] = source.replace(sources, '').split('#');
      await access(join(packagesDir, file)).catch(() => lost.push(exported));
      if (!line) {
        lost.push(exported);
      }
    }

    expect(lost).toEqual([]);
    expect(references[name]?.length).toBeGreaterThan(0);
  });
});
