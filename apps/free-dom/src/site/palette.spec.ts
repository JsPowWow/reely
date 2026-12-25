import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sheet = readFileSync(resolve(import.meta.dirname, '../styles.css'), 'utf8');

type Theme = 'light' | 'dark';

// a token of the sheet's root in one theme: the side of its `light-dark()` pair, or its one value
const color = (name: string, theme: Theme): string => {
  const value = new RegExp(`--${name}: ([^;]+);`).exec(sheet)?.[1] ?? '';
  const [light, dark] = /^light-dark\((#\w{6}), (#\w{6})\)$/.exec(value)?.slice(1) ?? [value, value];
  const picked = (theme === 'light' ? light : dark) ?? '';
  expect(picked, `--${name}`).toMatch(/^#[\da-f]{6}$/);
  return picked;
};

const channels = [1, 3, 5] as const;
const weights = [0.2126, 0.7152, 0.0722] as const;

const luminance = (hex: string): number =>
  channels.reduce((sum, at, index) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return sum + linear * (weights[index] ?? 0);
  }, 0);

const contrast = (one: string, other: string): number => {
  const [low = 0, high = 0] = [luminance(one), luminance(other)].sort((a, b) => a - b);
  return (high + 0.05) / (low + 0.05);
};

// text on the ground it is written on: WCAG AA for body text
const text = [
  ['ink', 'ground'],
  ['ink', 'panel'],
  ['slate', 'ground'],
  ['slate', 'panel'],
  ['signal-ink', 'panel'],
  ['flag-ink', 'panel'],
  ['graphite', 'signal'],
  ['asphalt', 'plate'],
  ['code-text', 'pane'],
  ['ground', 'ink'],
  ['ground', 'slate'],
  ['asphalt', 'pit'],
  ['pit-slate', 'pit'],
] as const;

describe.each(['light', 'dark'] as const)('the %s palette', (theme) => {
  it.each(text)('reads --%s on --%s', (ink, ground) => {
    expect(contrast(color(ink, theme), color(ground, theme))).toBeGreaterThanOrEqual(4.5);
  });
});
