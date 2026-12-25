/** What a reader from React or Solid looks for in dommy's API and finds under another name, or not at all. */
export type AbsentIdea =
  | 'context'
  | 'store'
  | 'portal'
  | 'boundary'
  | 'server'
  | 'suspense'
  | 'state'
  | 'effect'
  | 'memo'
  | 'index'
  | 'switch';

// the words typed for each idea, in lowercase
const wordsOf = {
  context: ['context', 'provider', 'inject'],
  store: ['store', 'redux', 'zustand'],
  portal: ['portal', 'teleport'],
  boundary: ['boundary', 'errorboundary'],
  server: ['ssr', 'hydrat', 'server', 'rendertostring'],
  suspense: ['suspense', 'lazy'],
  state: ['usestate', 'createsignal'],
  effect: ['useeffect', 'createeffect', 'uselayouteffect'],
  memo: ['memo'],
  index: ['index'],
  switch: ['switch', 'match'],
} as const satisfies Record<AbsentIdea, readonly string[]>;

function isAbsentIdea(key: string): key is AbsentIdea {
  return Object.hasOwn(wordsOf, key);
}

/** The idea a filter query asks for, when dommy answers it under another name or leaves it out. */
export const absentIdeaOf = (query: string): AbsentIdea | undefined => {
  const needle = query.toLowerCase().replaceAll(/[\s<>-]/g, '');
  if (needle.length < 3) {
    return undefined;
  }
  return Object.keys(wordsOf)
    .filter(isAbsentIdea)
    .find((idea) => wordsOf[idea].some((word: string) => needle.includes(word)));
};
