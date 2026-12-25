import { isString } from '@reely/basics';
import { effect, untracked } from '@reely/dommy';

import { localized } from '../i18n/localized';

import type { ru } from './demo.words.ru';

/** The values a word names in braces: `{count}`. */
export type WordValues = Readonly<Record<string, string | number>>;

/** A word of a live demo, keyed by its English. */
export type DemoWord = keyof typeof ru;

/** A Russian word, or what builds it where Russian bends it by the numbers. */
export type RussianWord = string | ((values: WordValues) => string);

const russian = localized<Partial<Record<string, RussianWord>>>({}, () =>
  import('./demo.words.ru').then((module) => module.ru)
);

const fill = (template: string, values: WordValues): string =>
  template.replace(/\{(\w+)\}/g, (braced, name: string) => String(values[name] ?? braced));

/**
 * What a demo shows for `english`, in the language of the site. A demo's listing reads as English and its
 * screen follows the language: read this in a binding, an effect or a computed.
 */
export const say = (english: DemoWord, values: WordValues = {}): string => sayName(english, values);

/** `say` for a name that comes from data, such as a path: a name that is no word of a demo is shown as it is. */
export const sayName = (name: string, values: WordValues = {}): string => {
  const word = russian()[name] ?? name;
  return isString(word) ? fill(word, values) : word(values);
};

/** `say` as a getter, the shape a child or a prop is bound by. */
export const t =
  (english: DemoWord, values?: WordValues): (() => string) =>
  () =>
    say(english, values);

// a demo built by hand has no owner to stop a binding with: its nodes are held weakly, and go when they go
const followers = new Set<WeakRef<Node>>();
const writers = new WeakMap<Node, () => void>();

effect(() => {
  russian();
  untracked(() => {
    for (const follower of followers) {
      const node = follower.deref();
      node ? writers.get(node)?.() : followers.delete(follower);
    }
  });
});

/** Runs `write` on `node` now, and again in every language the site is switched to while the node lives. */
export const follow = <N extends Node>(node: N, write: (node: N) => void): N => {
  writers.set(node, () => write(node));
  followers.add(new WeakRef(node));
  untracked(() => write(node));
  return node;
};

const textNode = (read: () => string): Text =>
  follow(document.createTextNode(''), (node) => {
    node.data = read();
  });

/** A text node of a demo built by hand, that follows the language. */
export const word = (english: DemoWord, values?: WordValues): Text => textNode(() => say(english, values));

/** `word` for a name that comes from data, as `sayName` is `say` for one. */
export const wordName = (name: string): Text => textNode(() => sayName(name));
