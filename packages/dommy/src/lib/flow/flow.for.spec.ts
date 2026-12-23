import { scopedLogger } from '@reely/logger';
import { subscriberCount } from '@reely/signals/testing';

import { button, dd, defineDommyConfig, div, dt, For, li, mount, signal, ul } from '../../index';

import type { Signal } from '../../index';

interface Racer {
  id: string;
  name: string;
}

const racer = (id: string, name = id.toUpperCase()): Racer => ({ id, name });

const renderBoard = (
  racers: Signal<readonly Racer[]>,
  lap = signal(1)
): { board: HTMLUListElement; dispose: VoidFunction } => {
  const board = ul();
  const dispose = mount(board, () =>
    For({
      each: racers,
      by: (item) => item.id,
      children: (item, index) => li({ id: () => item().id }, () => `${index() + 1}. ${item().name} L${lap.value}`),
    })
  );
  return { board, dispose };
};

const rowsOf = (board: HTMLElement): HTMLLIElement[] => Array.from(board.querySelectorAll('li'));
const textsOf = (board: HTMLElement): string[] => rowsOf(board).map((row) => row.textContent ?? '');

describe('For', () => {
  it('adds, removes and moves rows of a list changed in place, under a signal with `equals: () => false`', () => {
    const garage = { cars: [racer('a'), racer('b')] };
    const state = signal(garage, { equals: () => false });
    const board = ul();
    mount(board, () => For({ each: () => state.value.cars, by: (car) => car.id, children: (car) => li(car().name) }));

    garage.cars.reverse().push(racer('c'));
    garage.cars.splice(1, 1);
    state.value = garage;

    expect(textsOf(board)).toStrictEqual(['B', 'C']);
  });

  it('renders one node per item, in order', () => {
    const { board } = renderBoard(signal([racer('a'), racer('b')]));

    expect(textsOf(board)).toEqual(['1. A L1', '2. B L1']);
  });

  it('keeps the node of a key and updates it in place when its item changes', () => {
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const { board } = renderBoard(racers);
    const [rowA, rowB] = rowsOf(board);

    racers.value = [racer('a', 'Bolt'), racer('b')];

    expect(rowsOf(board)).toEqual([rowA, rowB]);
    expect(textsOf(board)).toEqual(['1. Bolt L1', '2. B L1']);
  });

  it('inserts new items and removes gone ones, keeping the other nodes', () => {
    const racers = signal<readonly Racer[]>([racer('a'), racer('b'), racer('c')]);
    const { board } = renderBoard(racers);
    const [rowA, , rowC] = rowsOf(board);

    racers.value = [racer('d'), racer('a'), racer('c')];

    expect(textsOf(board)).toEqual(['1. D L1', '2. A L1', '3. C L1']);
    expect(rowsOf(board)[1]).toBe(rowA);
    expect(rowsOf(board)[2]).toBe(rowC);
  });

  it('reorders by moving nodes, and moves only the rows that changed places', () => {
    const racers = signal<readonly Racer[]>(['a', 'b', 'c', 'd'].map((id) => racer(id)));
    const { board } = renderBoard(racers);
    const [rowA, rowB, rowC, rowD] = rowsOf(board);
    const observer = new MutationObserver(() => undefined);
    observer.observe(board, { childList: true });

    racers.value = ['d', 'a', 'b', 'c'].map((id) => racer(id));
    const moved = observer.takeRecords().flatMap((record) => Array.from(record.addedNodes));
    observer.disconnect();

    expect(rowsOf(board)).toEqual([rowD, rowA, rowB, rowC]);
    expect(moved).toEqual([rowD]);
    expect(textsOf(board)).toEqual(['1. D L1', '2. A L1', '3. B L1', '4. C L1']);
  });

  it('keeps the focus in a row that moves', () => {
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const board = ul();
    document.body.append(board);
    mount(board, () =>
      For({
        each: racers,
        by: (item) => item.id,
        children: (item) =>
          li(
            null,
            button(null, () => item().name)
          ),
      })
    );
    const focused = board.querySelectorAll('button')[1];
    focused?.focus();

    racers.value = [racer('b'), racer('a')];

    expect(document.activeElement).toBe(focused);
    board.remove();
  });

  it('keeps the focus in a row that moves inside a shadow root', () => {
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const host = document.body.appendChild(document.createElement('div'));
    const root = host.attachShadow({ mode: 'open' });
    const board = root.appendChild(ul());
    mount(board, () =>
      For({
        each: racers,
        by: (item) => item.id,
        children: (item) =>
          li(
            null,
            button(null, () => item().name)
          ),
      })
    );
    const focused = board.querySelectorAll('button')[1];
    focused?.focus();

    racers.value = [racer('b'), racer('a')];

    expect(root.activeElement).toBe(focused);
    host.remove();
  });

  it('renders the first item of a duplicate key, and warns of the rest through the dommy logger', () => {
    const warn = vi.fn();
    defineDommyConfig({ useLogger: true, logger: { ...scopedLogger(), warn } });

    const { board } = renderBoard(signal([racer('a', 'Bolt'), racer('a', 'Flash')]));

    expect(textsOf(board)).toEqual(['1. Bolt L1']);
    expect(warn).toHaveBeenCalledExactlyOnceWith('For: duplicate key a; the item is not rendered');
    defineDommyConfig({ useLogger: false });
  });

  it('moves the row of an item changed in place, and leaves its text as it was', () => {
    const bolt = racer('a', 'Bolt');
    const racers = signal<readonly Racer[]>([bolt, racer('b')], { equals: false });
    const board = ul();
    mount(board, () => For({ each: racers, by: (car) => car.id, children: (car) => li(null, () => car().name) }));

    bolt.name = 'Flash';
    racers.value = [...racers.value].reverse();

    expect(textsOf(board)).toEqual(['B', 'Bolt']);
  });

  it('releases the bindings of a removed row, and of every row when disposed', () => {
    const lap = signal(1);
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const { dispose } = renderBoard(racers, lap);
    const withTwoRows = subscriberCount(lap);

    racers.value = [racer('a')];
    const withOneRow = subscriberCount(lap);
    dispose();

    expect(withTwoRows).toBe(2);
    expect(withOneRow).toBe(1);
    expect(subscriberCount(lap)).toBe(0);
    expect(subscriberCount(racers)).toBe(0);
  });

  it('moves a row of several nodes as one, and takes all of them away with it', () => {
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const board = div();
    mount(board, () =>
      For({
        each: racers,
        by: (item) => item.id,
        children: (item) => [dt(null, () => item().id), dd(null, () => item().name)],
      })
    );

    racers.value = [racer('b'), racer('a')];
    const reordered = board.textContent;
    racers.value = [racer('a')];

    expect(reordered).toBe('bBaA');
    expect(board.textContent).toBe('aA');
  });

  it('hears its list written by a row while it renders, and every write after', () => {
    const racers = signal<readonly Racer[]>([racer('a')]);
    let firstRow = true;
    const board = ul();
    mount(board, () =>
      For({
        each: racers,
        by: (item) => item.id,
        children: (item) => {
          if (firstRow) {
            firstRow = false;
            racers.value = [racer('a'), racer('b')];
          }
          return li(() => item().name);
        },
      })
    );
    const written = textsOf(board);

    racers.value = [racer('c')];

    expect([written, textsOf(board)]).toEqual([['A', 'B'], ['C']]);
  });

  it('renders nothing for an empty list, and rows once there are items', () => {
    const racers = signal<readonly Racer[]>([]);
    const { board } = renderBoard(racers);
    const empty = rowsOf(board).length;

    racers.value = [racer('a')];

    expect(empty).toBe(0);
    expect(textsOf(board)).toEqual(['1. A L1']);
  });

  it.each([
    ['a row', 'x', ''],
    ['`by`', '', 'x'],
  ])('keeps the rows as they were when %s throws during an update', (_case, badRow, badKey) => {
    const lap = signal(1);
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const board = ul();
    const dispose = mount(board, () =>
      For({
        each: racers,
        by: (item) => {
          if (item.id === badKey) {
            throw new Error('broken racer');
          }
          return item.id;
        },
        children: (item, index) => {
          const row = li(() => `${index() + 1}. ${item().name} L${lap.value}`);
          if (item().id === badRow) {
            throw new Error('broken racer');
          }
          return row;
        },
      })
    );
    const rows = rowsOf(board);

    expect(() => {
      racers.value = [racer('c'), racer('b', 'Bolt'), racer('a'), racer('x')];
    }).toThrow('broken racer');
    const subscribers = subscriberCount(lap);
    lap.value = 2;

    expect(subscribers).toBe(2);
    expect(rowsOf(board)).toEqual(rows);
    expect(textsOf(board)).toEqual(['1. A L2', '2. B L2']);

    racers.value = [racer('b', 'Bolt'), racer('c')];

    expect(textsOf(board)).toEqual(['1. Bolt L2', '2. C L2']);
    expect(rowsOf(board)[0]).toBe(rows[1]);
    expect(subscriberCount(lap)).toBe(2);
    dispose();
    expect(subscriberCount(lap)).toBe(0);
  });
});

describe('For, an update with the same keys in the same order', () => {
  it('keeps every node and moves none, and updates only the rows whose item changed', () => {
    const racers = signal<readonly Racer[]>([racer('a'), racer('b'), racer('c')]);
    const { board } = renderBoard(racers);
    const rows = rowsOf(board);
    const observer = new MutationObserver(() => undefined);
    observer.observe(board, { childList: true, characterData: true, subtree: true });

    racers.value = [racer('a'), racer('b', 'Bolt'), racer('c')];
    const records = observer.takeRecords();
    observer.disconnect();

    expect(rowsOf(board)).toEqual(rows);
    expect(records.map((record) => record.target.textContent)).toEqual(['2. Bolt L1']);
    expect(textsOf(board)).toEqual(['1. A L1', '2. Bolt L1', '3. C L1']);
  });

  it('asks `by` once per item, and releases every row on dispose', () => {
    const lap = signal(1);
    const by = vi.fn((item: Racer) => item.id);
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const board = ul();
    const dispose = mount(board, () =>
      For({ each: racers, by, children: (item) => li(() => `${item().name} L${lap.value}`) })
    );
    by.mockClear();

    racers.value = [racer('a', 'Bolt'), racer('b')];
    const calls = by.mock.calls.length;
    const subscribers = subscriberCount(lap);
    dispose();

    expect(calls).toBe(2);
    expect(subscribers).toBe(2);
    expect(subscriberCount(lap)).toBe(0);
  });

  it.each([
    [
      '`by` throws on a later item',
      {
        get id(): string {
          throw new Error('broken racer');
        },
        name: 'B',
      },
    ],
    [
      'a later key differs and its row throws',
      {
        id: 'x',
        get name(): string {
          throw new Error('broken racer');
        },
      },
    ],
  ])('writes no item when %s', (_case, broken) => {
    const racers = signal<readonly Racer[]>([racer('a'), racer('b')]);
    const { board } = renderBoard(racers);
    const [rowA] = rowsOf(board);

    expect(() => {
      racers.value = [racer('a', 'Bolt'), broken];
    }).toThrow('broken racer');
    const afterThrow = textsOf(board);
    racers.value = [racer('a', 'Bolt'), racer('c')];

    expect(afterThrow).toEqual(['1. A L1', '2. B L1']);
    expect(textsOf(board)).toEqual(['1. Bolt L1', '2. C L1']);
    expect(rowsOf(board)[0]).toBe(rowA);
  });
});
