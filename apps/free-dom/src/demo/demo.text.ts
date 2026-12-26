import { plural } from '@reely/strings';

import { localized } from '../i18n/localized';

import type { Locale } from '../i18n/locale';
import type { WriteKind } from './demo.types';

const language: Locale = 'en';

const en = {
  meter: {
    built: 'Built at first render',
    labels: {
      text: 'Text edits',
      attribute: 'Attribute edits',
      move: 'Nodes moved',
      node: 'Nodes added or removed',
    } satisfies Record<WriteKind, string>,
    /** The labels a narrow screen posts in one row. */
    short: {
      built: 'Built',
      text: 'Text',
      attribute: 'Attrs',
      move: 'Moved',
      node: 'Nodes ±',
    } satisfies Record<'built' | WriteKind, string>,
    what: 'What is a node?',
    explained:
      'A node is one element or one piece of text on the page. The counter shows how many the first render built, then every write since: text and attribute edits change a node that is there, a move puts it elsewhere, and the last count is of nodes added or removed.',
    /** How the announcement counts the writes of one kind. */
    count: {
      text: (count: number): string => `${count} ${plural(count, { one: 'text edit', other: 'text edits' }, language)}`,
      attribute: (count: number): string =>
        `${count} ${plural(count, { one: 'attribute edit', other: 'attribute edits' }, language)}`,
      move: (count: number): string =>
        `${count} ${plural(count, { one: 'node moved', other: 'nodes moved' }, language)}`,
      node: (count: number): string =>
        `${count} ${plural(count, { one: 'node added or removed', other: 'nodes added or removed' }, language)}`,
    } satisfies Record<WriteKind, (count: number) => string>,
    change: (writes: readonly string[], total: number): string =>
      `Last change: ${writes.join(', ')}. ${total} ${plural(
        total,
        {
          one: 'write',
          other: 'writes',
        },
        language
      )} since the first render.`,
  },
  source: {
    title: 'Source',
    /** Names a lit line that is off the screen. */
    line: (number: number): string => `highlighted: line ${number}`,
    /** Opens a folded listing. */
    all: (count: number): string => `Show all ${count} lines`,
    fewer: 'Show fewer lines',
    /** Stands where a folded listing leaves out its first lines. */
    above: (count: number): string => `Lines 1–${count} folded. Show them`,
  },
  /** Names the section that holds a page's demo and its source. */
  panelsLabel: 'Demo and source',
};

/** The words around a demo: its write counter and its source listing. */
export type DemoText = typeof en;

export const demoText = localized(en, () => import('./demo.text.ru').then((module) => module.ru));
