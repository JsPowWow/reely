import type { SitePackage } from '../site/site.packages';
import type { ReferenceEntry } from './reference.generator';

/** What a value is for, the heading it stands under. */
export type ValueGroup = 'values' | 'elements' | 'flow' | 'signals' | 'mount' | 'router';

// dommy is the one package large enough to group, and where its source declares a value says what for;
// the first path that matches wins, and what none matches builds elements
const dommyPaths = [
  { group: 'flow', path: /\/lib\/flow\// },
  { group: 'signals', path: /\/packages\/signals\// },
  { group: 'mount', path: /\/lib\/(mount|config)\.ts/ },
  { group: 'router', path: /\/packages\/router\/|\/lib\/router\// },
] as const satisfies readonly { group: ValueGroup; path: RegExp }[];

/** The groups of a package's values, in the order shown: by source path for dommy, one group for any other. */
export const valueGroups = (
  name: SitePackage,
  values: readonly ReferenceEntry[]
): readonly { group: ValueGroup; members: readonly ReferenceEntry[] }[] => {
  const groupOf = ({ source }: ReferenceEntry): ValueGroup =>
    name === 'dommy' ? dommyPaths.find(({ path }) => path.test(source))?.group ?? 'elements' : 'values';
  const order: readonly ValueGroup[] = ['values', 'elements', ...dommyPaths.map(({ group }) => group)];
  return order
    .map((group) => ({ group, members: values.filter((entry) => groupOf(entry) === group) }))
    .filter(({ members }) => members.length > 0);
};
