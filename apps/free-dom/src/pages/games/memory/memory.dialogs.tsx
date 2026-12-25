import { For, Show } from '@reely/dommy';
import type { Signal } from '@reely/dommy';
import { isNonEmpty, mapNullable } from '@reely/utils';

import { gamesText } from '../games.text';
import { formatDay, formatTime } from './memory.leaderboard';
import { movesOf } from './memory.moments';
import { Modal } from './modal';

import css from './memory.module.css';

import type { MemoryResult } from './memory.leaderboard';

interface VictoryProps {
  open: Signal<boolean>;
  moves: () => number;
  /** How long the game took, in ms. */
  time: () => number;
  place: () => number | undefined;
  onNewGame: VoidFunction;
}

/** The win, posted: its moves and time, and its place when it made the best ten. */
export const Victory = ({
  open,
  moves,
  time,
  place,
  onNewGame,
}: VictoryProps): Node => (
  <Modal open={open} title={() => gamesText().game.victory.title}>
    <div className={css.score}>
      <p className={css.posted}>
        {() => `${movesOf(moves())}, ${formatTime(time())}`}
      </p>
      <Show
        when={place}
        fallback={() => (
          <p className={css.note}>{() => gamesText().game.victory.notRanked}</p>
        )}
      >
        {(posted) => (
          <p className={css.ranked}>
            <span className={css.place} data-place={posted}>
              {posted}
            </span>{' '}
            {() => gamesText().game.victory.onLeaderboard}
          </p>
        )}
      </Show>
    </div>
    <div className={css.actions}>
      <button type='button' className={css.solid} onClick={onNewGame}>
        {() => gamesText().game.newGame}
      </button>
      <button type='button' onClick={() => open.set(false)}>
        {() => gamesText().game.victory.close}
      </button>
    </div>
  </Modal>
);

interface BestTenProps {
  open: Signal<boolean>;
  best: () => readonly MemoryResult[];
  place: () => number | undefined;
}

/** The best ten as a timing sheet: the leader's plate in signal, by CSS. */
export const BestTen = ({ open, best, place }: BestTenProps): Node => (
  <Modal open={open} title={() => gamesText().game.leaderboard}>
    <Show
      when={() => isNonEmpty(best())}
      fallback={() => (
        <p className={css.note}>{() => gamesText().game.best.empty}</p>
      )}
    >
      {() => (
        <table className={css.results}>
          <caption className='visually-hidden'>
            {() => gamesText().game.best.caption}
          </caption>
          <thead>
            <tr>
              <th scope='col'>{() => gamesText().game.best.place}</th>
              <th scope='col'>{() => gamesText().game.best.moves}</th>
              <th scope='col'>{() => gamesText().game.time}</th>
              <th scope='col'>{() => gamesText().game.best.date}</th>
            </tr>
          </thead>
          <tbody>
            <For each={best} by={({ at, moves }) => `${at}:${moves}`}>
              {(result, index) => (
                <tr
                  aria={{
                    ariaCurrent: () =>
                      index() + 1 === place() ? 'true' : undefined,
                  }}
                >
                  <td>
                    <span className={css.place}>{() => index() + 1}</span>
                  </td>
                  <td>{() => result().moves}</td>
                  <td>{() => mapNullable(formatTime, result().time) ?? '—'}</td>
                  <td>{() => formatDay(result().at)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
      )}
    </Show>
    <div className={css.actions}>
      <button type='button' onClick={() => open.set(false)}>
        {() => gamesText().game.victory.close}
      </button>
    </div>
  </Modal>
);
