import { packages } from '../measure/measures';
import { dependenciesOf, stackLayers } from './package.layers';
import { sitePackages } from './site.packages';

import type { SitePackage } from './site.packages';

const usesOf = (name: SitePackage): readonly string[] => packages[name].uses;

const graph: Record<string, readonly string[]> = { d: ['a', 'c'], c: ['b'], b: ['a'], a: [] };
const usesIn = (name: string): readonly string[] => graph[name] ?? [];

describe('stackLayers', () => {
  it('puts the site packages in layers, basics alone at the bottom of the stack', () => {
    expect(stackLayers(sitePackages, usesOf)).toEqual([
      ['basics'],
      ['signals', 'emitter', 'logger', 'async', 'colors', 'strings'],
      ['router', 'dommy-kit', 'queue', 'simple-store'],
      ['dommy', 'state-machine'],
    ]);
  });

  it('puts a package one layer above its deepest dependency, in the order given', () => {
    expect(stackLayers(['d', 'c', 'b', 'a'], usesIn)).toEqual([['a'], ['b'], ['c'], ['d']]);
    expect(stackLayers(['y', 'x'], () => [])).toEqual([['y', 'x']]);
  });

  it('throws on a cycle, naming it', () => {
    const cycle: Record<string, readonly string[]> = { a: ['b'], b: ['a'] };

    expect(() => stackLayers(['a', 'b'], (name) => cycle[name] ?? [])).toThrow('a -> b -> a');
  });
});

describe('dependenciesOf', () => {
  it('is everything a package is built on, however deep', () => {
    expect(dependenciesOf('d', ['a', 'b', 'c', 'd'], usesIn)).toEqual(new Set(['a', 'b', 'c']));
    expect(dependenciesOf('dommy', sitePackages, usesOf)).toEqual(new Set(['basics', 'signals', 'router']));
    expect(dependenciesOf('basics', sitePackages, usesOf)).toEqual(new Set());
  });
});
