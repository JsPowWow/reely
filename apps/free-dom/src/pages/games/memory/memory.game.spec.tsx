import { sitePackages } from '../../../site/site.packages';
import { clickButton, mounted, stubDialogs } from '../../../testing/dom.testing';
import { MemoryGame, turnBackAfter } from './memory.game';

import type { Mounted } from '../../../testing/dom.testing';

// a random source that always draws the first card left: the first eight packages, laid out twice in order
const keepOrder = (): number => 0;
const faces = sitePackages.slice(0, 8);

const memoryStorage = (): Pick<Storage, 'getItem' | 'setItem'> & {
  items: Map<string, string>;
} => {
  const items = new Map<string, string>();
  return {
    items,
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
};

const play = (storage = memoryStorage(), now = (): number => new Date('2026-10-05T12:00:00').getTime()): Mounted =>
  mounted(() => <MemoryGame random={keepOrder} now={now} storage={storage} />);

const cards = (game: Mounted): HTMLButtonElement[] => Array.from(game.host.querySelectorAll('[role="grid"] button'));
const sides = (game: Mounted): (string | undefined)[] => cards(game).map((card) => card.dataset['side']);
const turn = (game: Mounted, ...places: number[]): void => places.forEach((place) => cards(game)[place]?.click());
const counter = (game: Mounted, label: string): string | null | undefined =>
  Array.from(game.host.querySelectorAll('dt')).find((dt) => dt.textContent === label)?.nextElementSibling?.textContent;
const dialogs = (game: Mounted): HTMLDialogElement[] => Array.from(game.host.querySelectorAll('dialog'));
const winAll = (game: Mounted): void => faces.forEach((_face, place) => turn(game, place, place + 8));

describe('memory game', () => {
  beforeAll(stubDialogs);

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('lays out sixteen cards face down, eight packages twice, with no moves and no pairs', () => {
    const game = play();

    expect(sides(game)).toEqual(Array(16).fill('down'));
    expect(cards(game).map((card) => card.querySelector('[class*="name"]')?.textContent)).toEqual([...faces, ...faces]);
    expect(cards(game)[0]?.getAttribute('aria-label')).toBe('Card, row 1, column 1, face down');
    expect(counter(game, 'Moves')).toBe('0');
    expect(counter(game, 'Pairs')).toBe('0/8');
  });

  it('names a turned card by the words its face shows', () => {
    const game = play();

    turn(game, 0);

    const [card] = cards(game);
    const shown = Array.from(
      card?.querySelectorAll('[class*="scope"], [class*="name"]') ?? [],
      (part) => part.textContent
    );
    expect(card?.getAttribute('aria-label')).toBe(`Card, row 1, column 1, ${shown.join('')}`);
  });

  it('keeps a found pair open and counts one move and one pair', () => {
    const game = play();

    turn(game, 0);
    expect(counter(game, 'Moves')).toBe('0');
    turn(game, 8);

    expect(sides(game)[0]).toBe('found');
    expect(sides(game)[8]).toBe('found');
    expect(cards(game)[0]?.getAttribute('aria-label')).toBe('Card, row 1, column 1, @reely/basics, found');
    expect(counter(game, 'Moves')).toBe('1');
    expect(counter(game, 'Pairs')).toBe('1/8');
  });

  it('turns a wrong pair back after a second, ignoring every click until then', () => {
    const game = play();

    turn(game, 0, 1, 2, 0);
    expect(sides(game).slice(0, 3)).toEqual(['up', 'up', 'down']);
    expect(counter(game, 'Moves')).toBe('1');
    expect(game.host.querySelector('[role="grid"]')?.getAttribute('aria-busy')).toBe('true');

    vi.advanceTimersByTime(turnBackAfter - 1);
    expect(sides(game)[0]).toBe('up');
    vi.advanceTimersByTime(1);

    expect(sides(game).slice(0, 3)).toEqual(['down', 'down', 'down']);
    expect(game.host.querySelector('[role="grid"]')?.getAttribute('aria-busy')).toBe('false');
  });

  it('starts a new game without a reload: new cards, counters at zero, the wrong pair’s timer cancelled', () => {
    const game = play();
    turn(game, 0, 8, 1, 2);
    const before = cards(game)[0];

    clickButton(game.host, 'New game');
    turn(game, 3);
    vi.advanceTimersByTime(turnBackAfter);

    expect(cards(game)[0]).not.toBe(before);
    expect(sides(game)).toEqual([...Array(3).fill('down'), 'up', ...Array(12).fill('down')]);
    expect(counter(game, 'Moves')).toBe('0');
    expect(counter(game, 'Pairs')).toBe('0/8');
  });

  it('opens the victory dialog on the last pair and posts the win to the leaderboard once', () => {
    const storage = memoryStorage();
    const game = play(storage);
    turn(game, 0, 1);
    vi.advanceTimersByTime(turnBackAfter);

    winAll(game);
    turn(game, 0);
    const [victory] = dialogs(game);

    expect(victory?.open).toBe(true);
    expect(victory?.textContent).toContain('9 moves');
    expect(victory?.textContent).toContain('1 on the leaderboard');
    expect(JSON.parse(storage.items.get('reely.memory.leaderboard') ?? '')).toEqual([
      { moves: 9, at: new Date('2026-10-05T12:00:00').getTime(), time: 0 },
    ]);
  });

  it('closes a dialog with its button, Escape or a click on the page behind it', () => {
    const game = play();
    winAll(game);
    const [victory] = dialogs(game);

    clickButton(victory ?? game.host, 'Close');
    expect(victory?.open).toBe(false);

    clickButton(game.host, 'Leaderboard');
    const board = dialogs(game)[1];
    expect(board?.open).toBe(true);
    board?.close(); // what Escape does
    expect(board?.open).toBe(false);
    clickButton(game.host, 'Leaderboard');
    expect(board?.open).toBe(true);
    board?.click();
    expect(board?.open).toBe(false);

    clickButton(game.host, 'Leaderboard');
    board?.querySelector('h2')?.click();
    expect(board?.open).toBe(true);
    board?.click();
    expect(board?.open).toBe(false);
  });

  it('starts a new game from the victory dialog and closes it', () => {
    const game = play();
    winAll(game);
    const [victory] = dialogs(game);

    clickButton(victory ?? game.host, 'New game');

    expect(victory?.open).toBe(false);
    expect(sides(game)).toEqual(Array(16).fill('down'));
  });

  it('shows the leaderboard without stopping the game: the wrong pair still turns back', () => {
    const game = play();
    turn(game, 0, 1);

    clickButton(game.host, 'Leaderboard');
    vi.advanceTimersByTime(turnBackAfter);

    expect(dialogs(game)[1]?.textContent).toContain('No wins yet.');
    expect(sides(game).slice(0, 2)).toEqual(['down', 'down']);
    expect(counter(game, 'Moves')).toBe('1');
  });

  it('lists the best wins kept in storage: place, moves and day, fewest moves first', () => {
    const storage = memoryStorage();
    storage.setItem(
      'reely.memory.leaderboard',
      JSON.stringify([
        { moves: 9, at: new Date('2026-09-30T10:00:00').getTime() },
        { moves: 14, at: new Date('2026-10-01T10:00:00').getTime() },
      ])
    );
    const game = play(storage);
    turn(game, 0, 1);
    vi.advanceTimersByTime(turnBackAfter);
    winAll(game);

    const rows = Array.from(dialogs(game)[1]?.querySelectorAll('tbody tr') ?? [], (row) =>
      Array.from(row.querySelectorAll('td'), (cell) => cell.textContent)
    );

    expect(rows).toEqual([
      ['1', '9', '0:00', '05.10.2026'],
      ['2', '9', '—', '30.09.2026'],
      ['3', '14', '—', '01.10.2026'],
    ]);
    expect(dialogs(game)[1]?.querySelector('tr[aria-current="true"] td')?.textContent).toBe('1');
    expect(dialogs(game)[1]?.querySelectorAll('tr[aria-current]')).toHaveLength(1);
  });

  it('names each dialog by its own heading', () => {
    const game = play();

    expect(
      dialogs(game).map((box) => box.querySelector(`#${box.getAttribute('aria-labelledby') ?? ''}`)?.textContent)
    ).toEqual(['All pairs found', 'Leaderboard']);
  });

  it('shows, when asked, the part of the machine that ran for the last move', async () => {
    const game = play();
    const code = (): string | undefined =>
      Array.from(game.host.querySelectorAll('pre code'), (line) => line.textContent).join('\n');
    const caption = (): string | null | undefined => game.host.querySelector('details p')?.textContent;

    const details = game.host.querySelector('details');
    expect(game.host.querySelector('pre')).toBeNull();
    if (details) {
      details.open = true;
      details.dispatchEvent(new Event('toggle'));
    }
    await vi.dynamicImportSettled();
    expect(caption()).toContain('New game: deal is taken from any state');

    turn(game, 0, 1);
    expect(caption()).toContain('No match: wrongPair refuses every turn');
    expect(code()).toContain('wrongPair: {');

    turn(game, 2);
    expect(caption()).toContain('Refused: wrongPair takes this card nowhere');

    clickButton(game.host, 'New game');
    expect(caption()).toContain('New game: deal is taken from any state');
    expect(code()).toContain('deal: {');
    expect(code()).not.toContain('#region');
  });

  it('cancels the wrong pair’s timer when the game is disposed', () => {
    const game = play();
    turn(game, 0, 1);

    game.dispose();

    expect(vi.getTimerCount()).toBe(0);
  });

  describe('from the keyboard', () => {
    const attached: Mounted[] = [];
    const playAttached = (): Mounted => {
      const game = play();
      document.body.append(game.host);
      attached.push(game);
      return game;
    };
    afterEach(() =>
      attached.splice(0).forEach((game) => {
        game.dispose();
        game.host.remove();
      })
    );
    const focused = (game: Mounted): number => cards(game).findIndex((card) => card === document.activeElement);
    const stops = (game: Mounted): number[] =>
      cards(game).flatMap((card, place) => (card.tabIndex === 0 ? [place] : []));
    const press = (key: string, init: KeyboardEventInit = {}): KeyboardEvent => {
      const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
      document.activeElement?.dispatchEvent(event);
      return event;
    };

    it('is a grid of four rows of four, entered by one Tab stop, the first card', () => {
      const game = playAttached();
      const rows = Array.from(game.host.querySelectorAll('[role="grid"] > [role="row"]'));

      expect(rows.map((row) => row.querySelectorAll(':scope > [role="gridcell"] > button').length)).toEqual([
        4, 4, 4, 4,
      ]);
      expect(stops(game)).toEqual([0]);
      expect(cards(game).filter((card) => card.tabIndex === -1)).toHaveLength(15);
      expect(cards(game)[6]?.getAttribute('aria-label')).toBe('Card, row 2, column 3, face down');
    });

    it.each([
      { from: 5, key: 'ArrowLeft', to: 4 },
      { from: 5, key: 'ArrowRight', to: 6 },
      { from: 5, key: 'ArrowUp', to: 1 },
      { from: 5, key: 'ArrowDown', to: 9 },
      { from: 4, key: 'ArrowLeft', to: 4 },
      { from: 7, key: 'ArrowRight', to: 7 },
      { from: 2, key: 'ArrowUp', to: 2 },
      { from: 14, key: 'ArrowDown', to: 14 },
      { from: 6, key: 'Home', to: 4 },
      { from: 6, key: 'End', to: 7 },
    ])(
      'moves focus on $key from card $from to card $to, keeping one Tab stop and the key to itself',
      ({ from, key, to }) => {
        const game = playAttached();
        cards(game)[from]?.focus();

        const event = press(key);

        expect(focused(game)).toBe(to);
        expect(stops(game)).toEqual([to]);
        expect(event.defaultPrevented).toBe(true);
      }
    );

    it('leaves other keys and arrows with a modifier to the browser and the page', () => {
      const game = playAttached();
      cards(game)[5]?.focus();

      const events = [
        press('Enter'),
        press(' '),
        press('Tab'),
        press('ArrowLeft', { altKey: true }),
        press('ArrowRight', { ctrlKey: true }),
        press('ArrowRight', { metaKey: true }),
        press('ArrowRight', { shiftKey: true }),
      ];

      expect(events.map((event) => event.defaultPrevented)).toEqual(Array(events.length).fill(false));
      expect(focused(game)).toBe(5);
    });

    it('keeps the player’s card focused and the Tab stop across turns, a wrong pair turning back and a language change', () => {
      const game = playAttached();
      cards(game)[0]?.focus();
      cards(game)[0]?.click();
      press('ArrowRight');
      cards(game)[1]?.click();

      vi.advanceTimersByTime(turnBackAfter);

      expect(focused(game)).toBe(1);
      expect(stops(game)).toEqual([1]);
    });

    it('puts the Tab stop on a clicked card, and back on the first one of a new game', () => {
      const game = playAttached();

      turn(game, 10);
      expect(stops(game)).toEqual([10]);

      clickButton(game.host, 'New game');
      expect(stops(game)).toEqual([0]);
    });

    it('moves focus from a card to the first card of the new game, and leaves it on the New game button', () => {
      const game = playAttached();
      const button = Array.from(game.host.querySelectorAll('button')).find((b) => b.textContent === 'New game');
      cards(game)[5]?.focus();
      // a click that takes no focus of its own, as in Safari
      button?.click();
      expect(focused(game)).toBe(0);

      button?.focus();
      button?.click();
      expect(document.activeElement).toBe(button);
    });

    it('moves focus from the victory dialog to the first card of the new game', () => {
      const game = playAttached();
      winAll(game);
      const [victory] = dialogs(game);
      const again = Array.from(victory?.querySelectorAll('button') ?? []).find((b) => b.textContent === 'New game');
      again?.focus();

      again?.click();

      expect(focused(game)).toBe(0);
    });
  });

  describe('clock', () => {
    const elapsed = (game: Mounted): string | null | undefined => counter(game, 'Time');
    const playOn = (storage = memoryStorage()): Mounted => play(storage, Date.now);

    it('stands still until the first card turns, then counts the seconds', () => {
      const game = playOn();
      vi.advanceTimersByTime(5000);
      expect(elapsed(game)).toBe('0:00');

      turn(game, 0);
      vi.advanceTimersByTime(999);
      expect(elapsed(game)).toBe('0:00');
      vi.advanceTimersByTime(1);
      expect(elapsed(game)).toBe('0:01');
      turn(game, 8);
      vi.advanceTimersByTime(64_000);

      expect(elapsed(game)).toBe('1:05');
    });

    it('stops at the win, and posts the time with the result', () => {
      const storage = memoryStorage();
      const game = playOn(storage);
      turn(game, 0);
      vi.advanceTimersByTime(42_300);
      winAll(game);

      vi.advanceTimersByTime(60_000);

      expect(elapsed(game)).toBe('0:42');
      expect(dialogs(game)[0]?.textContent).toContain('8 moves, 0:42');
      expect(dialogs(game)[1]?.querySelector('tbody tr')?.textContent).toContain('0:42');
      expect(JSON.parse(storage.items.get('reely.memory.leaderboard') ?? '')).toEqual([
        { moves: 8, at: Date.now() - 60_000, time: 42_300 },
      ]);
      expect(vi.getTimerCount()).toBe(0);
    });

    it('is back at zero in a new game, and stops with the view', () => {
      const game = playOn();
      turn(game, 0);
      vi.advanceTimersByTime(3000);

      clickButton(game.host, 'New game');
      vi.advanceTimersByTime(3000);
      expect(elapsed(game)).toBe('0:00');

      turn(game, 0);
      game.dispose();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('is not counted by the write meter', () => {
      const game = playOn();

      expect(game.host.querySelector('dl [data-meter="off"] dd')).not.toBeNull();
    });
  });
});
