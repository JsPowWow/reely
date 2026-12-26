// @vitest-environment node
import { access } from 'node:fs/promises';
import { join } from 'node:path';

import { sitePackages } from '../site/site.packages';
import { referencesOf } from './reference.generator';
import { ru } from './reference.text.ru';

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

  // the docs of the overloads of one name are shown as one text
  it.each(sitePackages)('says each thing of an export of @reely/%s once', (name) => {
    const opening = (sentence: string): string => sentence.slice(0, 30);
    const repeated = references[name]?.filter(({ summary }) => {
      const openings = summary.split(/(?<=\.) /).map(opening);
      return new Set(openings).size < openings.length;
    });

    expect(repeated?.map((entry) => entry.name)).toEqual([]);
  });

  it.each(sitePackages)('says in Russian too what each export of @reely/%s is', (name) => {
    const untranslated = references[name]?.filter(({ summary }) => summary !== '' && !Object.hasOwn(ru, summary));

    expect(untranslated?.map((entry) => `${entry.name}: ${entry.summary}`)).toEqual([]);
  });

  it('keeps no translation of a summary the source no longer has', () => {
    const summaries = new Set(
      Object.values(references)
        .flat()
        .map((entry) => entry.summary)
    );

    expect(Object.keys(ru).filter((summary) => !summaries.has(summary))).toEqual([]);
  });

  it('leaves the code of a summary as it is in Russian', () => {
    const codeOf = (text: string): string[] => (text.match(/`[^`]*`/g) ?? []).sort();
    const changed = Object.entries(ru).filter(([en, said]) => codeOf(en).join() !== codeOf(said).join());

    expect(changed.map(([en]) => en)).toEqual([]);
  });

  // `Routes_2` and the like: names a bundler makes up, which no consumer can import
  it.each(sitePackages)('writes the types of @reely/%s with names a consumer knows', (name) => {
    const aliased = references[name]
      ?.flatMap((entry) => entry.signatures)
      .filter((text) => /[a-zA-Z]_\d+\b/.test(text));

    expect(aliased).toEqual([]);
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
