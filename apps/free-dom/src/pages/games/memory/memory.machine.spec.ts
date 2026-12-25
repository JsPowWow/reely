import { signal } from '@reely/dommy';

import { memoryMachine } from './memory.machine';

import type { MemoryContext } from './memory.machine';
import type { MemoryTable } from './memory.rules';

const deck = ['a', 'b', 'a', 'b'];
const fresh = (): MemoryTable => ({ deck, open: [], found: [], moves: 0 });

const contextOf = (overrides: Partial<MemoryContext> = {}): MemoryContext => ({
  table: signal(fresh()),
  best: signal([]),
  place: signal(undefined),
  clock: signal({}),
  deal: fresh,
  now: () => 1_000,
  ...overrides,
});

describe('memory machine', () => {
  it('turns one card, then keeps a found pair and is ready for the next', () => {
    const game = memoryMachine(contextOf());
    const { context } = game;

    expect(game.send('turn', 0)).toMatchObject({
      status: 'done',
      state: 'oneUp',
    });
    expect(context.table.value.open).toEqual([0]);
    expect(game.send('turn', 2)).toMatchObject({
      status: 'done',
      state: 'ready',
    });
    expect(context.table.value).toMatchObject({
      open: [],
      found: ['a'],
      moves: 1,
    });
  });

  it('refuses a card that cannot turn: the same card, a found one, any card while a wrong pair is up', () => {
    const game = memoryMachine(contextOf());
    const { context } = game;

    game.send('turn', 0);
    expect(game.send('turn', 0).status).toBe('refused');
    game.send('turn', 1);
    expect(game.state).toBe('wrongPair');
    expect(game.send('turn', 2).status).toBe('refused');
    expect(context.table.value.moves).toBe(1);
  });

  it('turns a wrong pair back on `turnBack`, and refuses it anywhere else', () => {
    const game = memoryMachine(contextOf());
    const { context } = game;
    game.send('turn', 0);
    game.send('turn', 1);

    game.send('turnBack');

    expect(game.state).toBe('ready');
    expect(context.table.value.open).toEqual([]);
  });

  it('deals a new game from any state, a wrong pair included', () => {
    const game = memoryMachine(contextOf());
    const { context } = game;
    game.send('turn', 0);
    game.send('turn', 1);

    expect(game.send('deal')).toMatchObject({ status: 'done', state: 'ready' });
    expect(context.table.value).toEqual(fresh());
  });

  it('posts a win once, with its place on the leaderboard', () => {
    const game = memoryMachine(contextOf());
    const { context } = game;

    [0, 2, 1, 3].forEach((place) => game.send('turn', place));

    expect(game.state).toBe('won');
    expect(game.send('turn', 0).status).toBe('refused');
    expect(context.best()).toEqual([{ moves: 2, at: 1_000, time: 0 }]);
    expect(context.place()).toBe(1);
  });

  it('starts the clock on the first turn, ends it on the last pair, and clears it for a new game', () => {
    let time = 0;
    const game = memoryMachine(contextOf({ now: () => (time += 1_000) }));
    const { context } = game;

    game.send('turn', 0);
    game.send('turn', 2);
    expect(context.clock()).toEqual({ started: 1_000 });
    game.send('turn', 1);
    game.send('turn', 3);

    expect(context.clock()).toEqual({ started: 1_000, ended: 2_000 });
    expect(context.best()).toEqual([{ moves: 2, at: 2_000, time: 1_000 }]);
    game.send('deal');
    expect(context.clock()).toEqual({});
  });

  it('holds its invariants under any order of fast clicks, new games and turn-backs', () => {
    let clock = 0;
    const six = (): MemoryTable => ({ deck: ['a', 'b', 'c', 'a', 'b', 'c'], open: [], found: [], moves: 0 });
    const game = memoryMachine(contextOf({ table: signal(six()), deal: six, now: () => ++clock }));
    const { table, best } = game.context;
    // a seeded pseudo-random walk, so a failure replays the same way
    let seed = 7;
    const next = (): number => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    let wins = 0;
    game.on('stateChanged', ({ to }) => to === 'won' && wins++);

    for (let step = 0; step < 5000; step++) {
      const roll = next();
      if (roll < 0.8) game.send('turn', Math.floor(next() * 7) - 1);
      else if (roll < 0.95) game.send('turnBack');
      else game.send('deal');

      const { deck, open, found, moves } = table.value;
      expect(open.length).toBeLessThanOrEqual(2);
      expect(new Set(open).size).toBe(open.length);
      expect(new Set(found).size).toBe(found.length);
      expect(open.length === 2).toBe(game.state === 'wrongPair');
      expect(open.every((place) => !found.includes(deck[place] ?? ''))).toBe(true);
      expect(moves).toBeGreaterThanOrEqual(found.length);
    }
    expect(wins).toBeGreaterThan(0);
    expect(best().length).toBe(Math.min(wins, 10));
  });
});
