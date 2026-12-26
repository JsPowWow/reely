import { computed } from '@reely/dommy';
import { mapNullable } from '@reely/utils';

import { sitePackages } from '../../../site/site.packages';
import { gamesText } from '../games.text';
import { packageGlyph } from './package.glyphs';

import css from './memory.module.css';

import type { CardSide } from './memory.rules';

interface MemoryCardProps {
  row: number;
  column: number;
  face: string;
  side: () => CardSide;
  /** 0 on the one card the Tab key reaches, -1 on the rest. */
  tabIndex: () => number;
  onFocus: VoidFunction;
  onTurn: VoidFunction;
}

// #region card
/**
 * A card: a button that turns over in place; only its side, its name for a
 * screen reader and whether it is the board's Tab stop are bound.
 */
export const MemoryCard = ({
  row,
  column,
  face,
  side,
  tabIndex,
  onFocus,
  onTurn,
}: MemoryCardProps): Node => {
  const lies = computed(side);
  const name = sitePackages.find((known) => known === face);
  return (
    <button
      type='button'
      className={css.card}
      data-side={lies}
      tabIndex={tabIndex}
      aria={{
        // the words on the face, so that voice control finds the card by them
        ariaLabel: () =>
          gamesText().game.card[lies()](row, column, `@reely/${face}`),
      }}
      onFocus={onFocus}
      onClick={onTurn}
    >
      <span className={css.turn}>
        <span className={css.back} aria={{ ariaHidden: 'true' }}>
          r
        </span>
        <span className={css.face} aria={{ ariaHidden: 'true' }}>
          {mapNullable(packageGlyph, name)}
          <span className={css.scope}>@reely/</span>
          <span className={css.name} lang='en'>
            {face}
          </span>
        </span>
      </span>
    </button>
  );
};
// #endregion
