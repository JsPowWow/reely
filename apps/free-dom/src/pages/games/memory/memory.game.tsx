import { createObjectReference, hasSome } from '@reely/basics';
import { computed, effect, Keyed, onCleanup, signal } from '@reely/dommy';
import { later, persisted } from '@reely/dommy-kit';

import { unmetered } from '../../../demo/mutation.meter';
import { sitePackages } from '../../../site/site.packages';
import { MemoryBoard } from './memory.board';
import { BestTen, Victory } from './memory.dialogs';
import { formatTime, isBoard } from './memory.leaderboard';
import { memoryMachine } from './memory.machine';
import {
  gameWords,
  MomentCode,
  momentOf,
  moments,
  refused,
} from './memory.moments';
import { cardAt, dealTable } from './memory.rules';

import css from './memory.module.css';

import type { MemoryResult } from './memory.leaderboard';
import type { GameClock } from './memory.machine';
import type { CodeMoment } from './memory.moments';
import type { MemoryTable, RandomSource } from './memory.rules';

const pairs = 8;

/** How long a wrong pair stays up before it turns back, in ms. */
export const turnBackAfter = 1000;

interface MemoryGameProps {
  random?: RandomSource;
  /** The time of day, which times a game and dates a win. */
  now?: () => number;
  storage?: Pick<Storage, 'getItem' | 'setItem'>;
}

/**
 * Sixteen cards of eight reely packages: find the pairs in as few moves as you
 * can. A state machine moves the game on over signals the page draws.
 */
export const MemoryGame = ({
  random = Math.random,
  now = Date.now,
  storage,
}: MemoryGameProps = {}): Node => {
  // #region state
  const deal = (): MemoryTable => dealTable(sitePackages, pairs, random);
  const table = signal(deal());
  // kept in localStorage, and in memory alone where storage fails
  const best = persisted<readonly MemoryResult[]>(
    'reely.memory.leaderboard',
    [],
    { storage, is: isBoard }
  );
  const place = signal<number | undefined>(undefined);
  // when the game started and ended
  const clock = signal<GameClock>({});
  const game = memoryMachine({ table, best, place, clock, deal, now });
  // the deck changes only with a new game, which lays out new cards
  const cards = computed(() => table().deck);
  // #endregion

  const phase = signal(game.state);
  // what was said, and about which table: read again in whatever language
  const said = signal({ moment: moments.deal, table: table.peek() });
  const code = signal<CodeMoment>(moments.deal);
  const victoryOpen = signal(false);
  const bestTenOpen = signal(false);

  onCleanup(
    game.on('stateChanged', (change) => {
      const moment = momentOf(change);
      phase.set(change.to);
      said.set({ moment, table: table() });
      code.set(moment);
      victoryOpen.set(change.to === 'won');
    })
  );

  // #region timer
  // the machine keeps no time: a wrong pair turns back a second after it is
  // up; a new game, or the view going, cancels the timer with this effect run
  effect(
    () =>
      phase() === 'wrongPair' &&
      later(turnBackAfter, () => game.send('turnBack'))
  );
  // #endregion

  // the whole seconds played, read again as each one passes until the win
  const elapsed = signal(0);
  const beat = signal(0);
  effect(() => {
    beat();
    const { started, ended } = clock();
    const time = hasSome(started) ? (ended ?? now()) - started : 0;
    elapsed.set(time - (time % 1000));
    hasSome(started) &&
      !hasSome(ended) &&
      later(1000 - (time % 1000), () => beat.update((beats) => beats + 1));
  });

  // a card never asks whether it may turn: the machine refuses what the rules
  // do not allow, and the code panel shows where
  const turn = (place: number): void => {
    game.send('turn', place).status === 'refused' &&
      code.set(refused(game.state));
  };
  const view = createObjectReference<HTMLDivElement>();
  const newGame = (): void => {
    // focus on a card, or in the victory dialog, goes with the old game
    const leaving = document.activeElement?.closest('[role="grid"], dialog');
    game.send('deal');
    leaving &&
      view.current?.querySelector<HTMLElement>('[role="grid"] button')?.focus();
  };

  return (
    <div className={css.game} elementRef={view}>
      <div className={css.table}>
        <div className={css.bar}>
          <dl className={css.counters}>
            <div>
              <dt>{() => gameWords().moves}</dt>
              <dd>{() => table().moves}</dd>
            </div>
            <div>
              <dt>{() => gameWords().pairs}</dt>
              <dd>{() => `${table().found.length}/${pairs}`}</dd>
            </div>
            {/* a figure that moves by itself would drown a move's writes */}
            <div {...unmetered}>
              <dt>{() => gameWords().time}</dt>
              <dd>{() => formatTime(elapsed())}</dd>
            </div>
          </dl>
          <div className={css.controls}>
            <button type='button' className={css.solid} onClick={newGame}>
              {() => gameWords().newGame}
            </button>
            <button type='button' onClick={() => bestTenOpen.set(true)}>
              {() => gameWords().leaderboard}
            </button>
          </div>
          <p className={css.status} aria={{ ariaLive: 'polite' }}>
            {() => said().moment.status(said().table)}
          </p>
        </div>
        <Keyed value={cards}>
          {(deck) => (
            <MemoryBoard
              deck={deck}
              side={(place) => cardAt(table(), place)}
              busy={() => phase() === 'wrongPair'}
              onTurn={turn}
            />
          )}
        </Keyed>
        <MomentCode moment={code} />
      </div>
      <Victory
        open={victoryOpen}
        moves={() => table().moves}
        time={elapsed}
        place={place}
        onNewGame={newGame}
      />
      <BestTen open={bestTenOpen} best={best} place={place} />
    </div>
  );
};
