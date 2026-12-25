import { hasSome } from '@reely/basics';
import { computed, signal } from '@reely/dommy';

import { gamesText } from '../games.text';
import { MemoryCard } from './memory.card';

import css from './memory.module.css';

import type { CardSide } from './memory.rules';

const columns = 4;

const rowStart = (place: number): number => place - (place % columns);

// where each key leads from a card; at an edge, the card itself
type Move = (place: number, count: number) => number;

const moves: ReadonlyMap<string, Move> = new Map<string, Move>([
  ['ArrowLeft', (place): number => Math.max(place - 1, rowStart(place))],
  [
    'ArrowRight',
    (place): number => Math.min(place + 1, rowStart(place) + columns - 1),
  ],
  ['ArrowUp', (place): number => (place < columns ? place : place - columns)],
  [
    'ArrowDown',
    (place, count): number =>
      place + columns < count ? place + columns : place,
  ],
  ['Home', rowStart],
  ['End', (place): number => rowStart(place) + columns - 1],
]);

interface MemoryBoardProps {
  deck: readonly string[];
  side: (place: number) => CardSide;
  /** A wrong pair is waiting to turn back. */
  busy: () => boolean;
  onTurn: (place: number) => void;
}

// #region board
/**
 * The cards as a grid with one Tab stop: the arrows, Home and End move between
 * them, and the stop stays on the card the player left.
 */
export const MemoryBoard = ({
  deck,
  side,
  busy,
  onTurn,
}: MemoryBoardProps): Node => {
  const current = signal(0);

  const move = (
    event: KeyboardEvent & { currentTarget: HTMLElement }
  ): void => {
    const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
    const step = moves.get(key);
    if (!hasSome(step) || altKey || ctrlKey || metaKey || shiftKey) {
      return;
    }
    // at an edge too: the arrows neither scroll the page nor turn it
    event.preventDefault();
    const next = step(current.peek(), deck.length);
    event.currentTarget.querySelectorAll('button')[next]?.focus();
  };

  const card = (face: string, place: number): Node => {
    const tabIndex = computed(() => (current() === place ? 0 : -1));
    return (
      <div role='gridcell'>
        <MemoryCard
          row={Math.floor(place / columns) + 1}
          column={(place % columns) + 1}
          face={face}
          side={() => side(place)}
          tabIndex={tabIndex}
          onFocus={() => current.set(place)}
          onTurn={() => {
            // not every browser focuses a clicked button
            current.set(place);
            onTurn(place);
          }}
        />
      </div>
    );
  };

  return (
    <div
      role='grid'
      className={css.board}
      aria={{ ariaLabel: () => gamesText().game.cards, ariaBusy: busy }}
      onKeyDown={move}
    >
      {Array.from({ length: deck.length / columns }, (_row, row) => (
        <div role='row' className={css.row}>
          {deck
            .slice(row * columns, (row + 1) * columns)
            .map((face, column) => card(face, row * columns + column))}
        </div>
      ))}
    </div>
  );
};
// #endregion
