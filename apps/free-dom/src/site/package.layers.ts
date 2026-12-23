import { hasSome } from '@reely/basics';

/** Which of `names` each package uses directly; other names are not part of the stack. */
type UsesOf<T extends string> = (name: T) => readonly string[];

const usedOf = <T extends string>(name: T, names: readonly T[], usesOf: UsesOf<T>): readonly T[] => {
  const uses = usesOf(name);
  return names.filter((candidate) => uses.includes(candidate));
};

/** Everything `name` is built on, however deep. */
export const dependenciesOf = <T extends string>(name: T, names: readonly T[], usesOf: UsesOf<T>): ReadonlySet<T> => {
  const found = new Set<T>();
  const visit = (current: T): void => {
    for (const used of usedOf(current, names, usesOf)) {
      if (!found.has(used)) {
        found.add(used);
        visit(used);
      }
    }
  };
  visit(name);
  return found;
};

/**
 * `names` in layers: the first uses none of the others, and every package sits one layer above its
 * deepest dependency. A layer keeps the order of `names`. Throws on a cycle.
 */
export const stackLayers = <T extends string>(names: readonly T[], usesOf: UsesOf<T>): readonly (readonly T[])[] => {
  const depths = new Map<T, number>();
  const depthOf = (name: T, path: readonly T[]): number => {
    const known = depths.get(name);
    if (hasSome(known)) {
      return known;
    }
    if (path.includes(name)) {
      throw new Error(`Packages use each other in a cycle: ${[...path.slice(path.indexOf(name)), name].join(' -> ')}`);
    }
    const below = usedOf(name, names, usesOf).map((used) => depthOf(used, [...path, name]));
    const depth = 1 + Math.max(0, ...below);
    depths.set(name, depth);
    return depth;
  };

  const layers: T[][] = [];
  for (const name of names) {
    const index = depthOf(name, []) - 1;
    layers[index] ??= [];
    layers[index].push(name);
  }
  return layers;
};
