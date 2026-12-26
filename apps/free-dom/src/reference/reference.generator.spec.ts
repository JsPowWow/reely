// @vitest-environment node
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { referencesOf } from './reference.generator';

import type { ReferenceEntry } from './reference.generator';

const fixture: Readonly<Record<string, string>> = {
  'kit/package.json': JSON.stringify({
    version: '1.0.0',
    exports: {
      './package.json': './package.json',
      '.': { types: './dist/index.d.ts' },
      './extra': { types: './dist/extra.d.ts' },
    },
  }),
  'kit/dist/index.d.ts': `
import { Shelf as Shelf_2 } from '@acme/shelf';
export declare type Shelf<T = string> = Shelf_2<T>;
/** Adds two numbers. */
export declare function add(a: number, b: number): number;
export declare function add(a: string, b: string): string;

/** A box that holds
 * one value, see {@link add}.
 *
 * Second paragraph.
 */
export declare interface Box<T> {
  /** not shown */
  value: T;
}

/** @deprecated use \`add\` */
export declare const plus: <T>(value: T, ...rest: T[]) => T;

export declare const bare: Box<string>;

declare type Hidden = string;

export declare class Queue<T> {
  #private;
  private secret;
  size: number;
  push(value: T): void;
}

export declare type Factory<Tag extends string> = (tag?: Tag) => Tag;
export declare const div: Factory<'div'>;
declare const stop_2: number;
export { stop_2 as stop }
`,
  'kit/dist/extra.d.ts': `
/** Only in the subpath. */
export declare const extra: () => void;
`,
  'kit/src/index.ts': `
export function add(a: number, b: number): number;
export function add(a: unknown, b: unknown): unknown {
  return a;
}
export interface Box<T> {
  value: T;
}
`,
  'kit/src/lib/plus.ts': `// the plus
export const plus = 1;
export const stop = 2;
`,
};

describe('referencesOf', () => {
  let packagesDir = '';
  let entries: readonly ReferenceEntry[] = [];

  const entry = (name: string): ReferenceEntry | undefined => entries.find((item) => item.name === name);

  beforeAll(async () => {
    packagesDir = await mkdtemp(join(tmpdir(), 'reference-'));
    await Promise.all(
      Object.entries(fixture).map(async ([file, text]) => {
        await mkdir(dirname(join(packagesDir, file)), { recursive: true });
        await writeFile(join(packagesDir, file), text);
      })
    );
    entries = (await referencesOf(packagesDir, ['kit'])).kit ?? [];
  });

  afterAll(() => rm(packagesDir, { recursive: true, force: true }));

  it('lists values before types, each group by name, and skips what is not exported', () => {
    expect(entries.map(({ name, kind }) => `${kind}:${name}`)).toEqual([
      'value:add',
      'value:bare',
      'value:div',
      'value:extra',
      'value:plus',
      'value:Queue',
      'value:stop',
      'type:Box',
      'type:Factory',
      'type:Shelf',
    ]);
  });

  it('groups the overloads of a function under its name, as the consumer reads them', () => {
    expect(entry('add')?.signatures).toEqual([
      'add(a: number, b: number): number',
      'add(a: string, b: string): string',
    ]);
    expect(entry('add')?.summary).toBe('Adds two numbers.');
  });

  it('writes a function constant as a call, and another constant with its type', () => {
    expect(entry('plus')?.signatures).toEqual(['plus<T>(value: T, ...rest: T[]): T']);
    expect(entry('bare')?.signatures).toEqual(['const bare: Box<string>']);
  });

  it('shows the members of an interface and the first paragraph of its JSDoc', () => {
    expect(entry('Box')?.signatures).toEqual(['interface Box<T> {\n  value: T;\n}']);
    expect(entry('Box')?.summary).toBe('A box that holds one value, see add.');
  });

  it('names an import by its module and own name, not by the alias the bundler gave it', () => {
    expect(entry('Shelf')?.signatures).toEqual(["type Shelf<T = string> = import('@acme/shelf').Shelf<T>"]);
  });

  it('keeps the private members of a class to itself', () => {
    expect(entry('Queue')?.signatures).toEqual(['class Queue<T> {\n  size: number;\n  push(value: T): void;\n}']);
  });

  it('marks what is deprecated', () => {
    expect(entry('plus')?.deprecated).toBe(true);
    expect(entry('add')?.deprecated).toBe(false);
  });

  it('names the entry of a subpath export', () => {
    expect(entry('extra')).toMatchObject({ entry: '/extra', summary: 'Only in the subpath.' });
    expect(entry('add')?.entry).toBe('');
  });

  it('counts a constant typed by its own name as one of a family, documented by the family type', () => {
    expect(entry('div')?.family).toBe('Factory');
    expect(entry('add')?.family).toBe('');
  });

  it('links each name to the line that declares it in the source', () => {
    const repo = 'https://github.com/JsPowWow/reely/blob/main/packages/kit/src';

    expect(entry('add')?.source).toBe(`${repo}/index.ts#L2`);
    expect(entry('plus')?.source).toBe(`${repo}/lib/plus.ts#L2`);
    expect(entry('extra')?.source).toBe(`${repo}/index.ts`);
    // renamed in the published types, under its own name in the source
    expect(entry('stop')?.source).toBe(`${repo}/lib/plus.ts#L3`);
  });
});
