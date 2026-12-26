/** The sections of the advanced topic and their parts, by the id of each heading: what its contents list. */
export const advancedOutline = [
  [
    'how-it-runs',
    ['effects-and-batch', 'tracking', 'signal-granularity', 'order', 'self-referencing', 'errors', 'cycles'],
  ],
  ['owner', ['what-an-owner-releases', 'releasing-bindings', 'untracked', 'signal-dom-node']],
  ['limitations', ['not-there', 'values', 'lifetime']],
  ['recipes', ['lifecycle-hooks', 'host-page', 'game-loop', 'saving', 'search', 'custom-elements', 'accessible']],
] as const;

type Section = (typeof advancedOutline)[number];

export type AdvancedId = Section[0] | Section[1][number];
