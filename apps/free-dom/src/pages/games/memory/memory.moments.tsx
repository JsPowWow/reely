import { Await, Keyed, Show, signal } from '@reely/dommy';
import type { ReelyNode, Signal } from '@reely/dommy';
import type { StateMachineChange } from '@reely/state-machine';

import { unmetered } from '../../../demo/mutation.meter';
import { SourceView } from '../../../demo/source.view';
import { gamesText } from '../games.text';

import css from './memory.module.css';

import type { GamesText } from '../games.text';
import type { Memory, MemoryPhase } from './memory.machine';
import type { MemoryTable } from './memory.rules';

/** What the code panel shows: the region of the machine that ran, and why. */
export interface CodeMoment {
  readonly region: 'turn' | 'deal' | 'wrongPair' | 'won';
  readonly caption: () => string;
}

/** A transition taken: the code that ran, and what the player reads then. */
export interface Moment extends CodeMoment {
  readonly status: (table: MemoryTable) => string;
}

/** The words of the game in the language of the site. */
export const gameWords = (): GamesText['game'] => gamesText().game;

export const movesOf = (count: number): string =>
  gamesText().game.movesOf(count);

const nothingUp = (): string => gamesText().game.turnACard;
const upFaces = ({ deck, open }: MemoryTable): string[] =>
  open.map((place) => String(deck[place]));

/** Every transition, by its event, or by the state a turn reached. */
export const moments: Record<MemoryPhase | 'deal' | 'turnBack', Moment> = {
  deal: {
    region: 'deal',
    caption: () => gamesText().game.code.deal,
    status: nothingUp,
  },
  oneUp: {
    region: 'turn',
    caption: () => gamesText().game.code.oneUp,
    status: (table) => gamesText().game.nowFindThePair(upFaces(table).join()),
  },
  ready: {
    region: 'turn',
    caption: () => gamesText().game.code.ready,
    status: ({ found }) => gamesText().game.pairOf(String(found.at(-1))),
  },
  wrongPair: {
    region: 'wrongPair',
    caption: () => gamesText().game.code.wrongPair,
    status: (table) => gamesText().game.noMatch(upFaces(table)),
  },
  turnBack: {
    region: 'wrongPair',
    caption: () => gamesText().game.code.turnBack,
    status: nothingUp,
  },
  won: {
    region: 'won',
    caption: () => gamesText().game.code.won,
    status: ({ found, moves }) =>
      gamesText().game.allFound(found.length, movesOf(moves)),
  },
};

export const momentOf = ({ event, to }: StateMachineChange<Memory>): Moment =>
  moments[event.type === 'turn' ? to : event.type];

/** A turn the machine refused: the state it was in has no target for it. */
export const refused = (state: MemoryPhase): CodeMoment => ({
  region: moments[state].region,
  caption: () => gamesText().game.code.refused(state),
});

// the names in backticks are code: every other piece of the split
const withCode = (text: string): ReelyNode[] =>
  text
    .split('`')
    .map((part, index) => (index % 2 ? <code>{part}</code> : part));

/**
 * Out of the way until asked for: a disclosure under the board that shows the
 * part of the machine that ran for the last move, cut from its source; the
 * highlighted source loads the first time it is opened.
 */
export const MomentCode = ({
  moment,
}: {
  moment: Signal<CodeMoment>;
}): Node => {
  const open = signal(false);
  return (
    <details
      {...unmetered}
      className={css.code}
      onToggle={(event) => open.set(event.currentTarget.open)}
    >
      <summary className={css.codeToggle}>
        {() => gamesText().game.code.summary}
      </summary>
      <Show when={open}>
        {() => (
          <Await
            promise={import('./memory.sources')}
            fallback={() => (
              <p className={css.note}>{() => gamesText().game.code.loading}</p>
            )}
            catch={() => (
              <p className={css.note}>{() => gamesText().game.code.failed}</p>
            )}
          >
            {({ snippet }) => (
              <Keyed value={moment}>
                {({ region, caption }) => (
                  <>
                    <Keyed value={caption}>
                      {(said) => <p className={css.said}>{withCode(said)}</p>}
                    </Keyed>
                    <SourceView
                      source={snippet('memory.machine.ts', region)}
                      caption='memory.machine.ts'
                    />
                  </>
                )}
              </Keyed>
            )}
          </Await>
        )}
      </Show>
    </details>
  );
};
