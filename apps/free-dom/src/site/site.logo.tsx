/** The letters of the logo, drawn on a 40 by 56 split-flap tile as 8-unit strokes; `public/brand` holds the same paths. */
export const logoGlyphs = {
  r: 'M15 43V13.5M15 26.5c0-7 4.5-10 13.5-10',
  e: 'M10.5 28h19a9.5 11 0 1 0-3.4 8.4',
  l: 'M18 5v29c0 6 3 9 9 9',
  y: 'M10 13l10.5 25M30 13 18.6 45.5c-1.4 3.6-3.8 5.3-8 5.3',
} as const;

type Glyph = keyof typeof logoGlyphs;

interface TileTone {
  top: string;
  bottom: string;
  hinge: string;
  ink: string;
}

// the lit tile is the mark; the rest are the dark tiles of the version for dark grounds
const lit: TileTone = { top: '#f5c518', bottom: '#e9b90c', hinge: '#a88600', ink: '#0d1115' };
const dark: TileTone = { top: '#2b3743', bottom: '#222c36', hinge: '#0d1115', ink: '#e9edf1' };

const word: readonly Glyph[] = ['r', 'e', 'e', 'l', 'y'];

const Tile = ({ glyph, tone, at }: { glyph: Glyph; tone: TileTone; at: number }): Node => (
  <g transform={`translate(${at * 43} 0)`}>
    <rect width='40' height='56' rx='3' fill={tone.bottom} />
    <path d='M3 0h34a3 3 0 0 1 3 3v25H0V3a3 3 0 0 1 3-3z' fill={tone.top} />
    <path d={logoGlyphs[glyph]} fill='none' stroke={tone.ink} stroke-width='8' />
    <rect y='27.5' width='40' height='1' fill={tone.hinge} />
  </g>
);

/** The horizontal logo for a dark ground: "reely" on five split-flap tiles, the first one lit. Decorative: its link names it. */
export const Logo = ({ className }: { className?: string }): Node => (
  <svg className={className} viewBox='0 0 212 56' aria={{ ariaHidden: 'true' }}>
    {word.map((glyph, at) => (
      <Tile glyph={glyph} tone={at === 0 ? lit : dark} at={at} />
    ))}
  </svg>
);
