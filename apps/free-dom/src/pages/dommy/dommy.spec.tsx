import { mount } from '@reely/dommy';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { measured } from '../../measure/measures';
import { clickButton, flushMutations, readWrites, typeInto } from '../../testing/dom.testing';
import { dommyExamples } from './dommy.examples';
import { DommyPage } from './dommy.page';
import { answerDelay } from './examples/api.search';

const section = (host: Element, id: string): Element => {
  const found = host.querySelector(`section#${id}`);
  if (!found) {
    throw new Error(`No section #${id}`);
  }
  return found;
};

/** The write board under a demo: text edits, attribute edits, nodes moved, nodes added or removed. */
const writes = (example: Element): number[] =>
  readWrites(example)
    .map((count) => Number.parseInt(count, 10))
    .slice(1);

describe('DommyPage', () => {
  let host: HTMLElement;
  let dispose: VoidFunction;

  beforeEach(() => {
    host = document.createElement('div');
    dispose = mount(host, () => <DommyPage />);
  });

  afterEach(() => {
    dispose();
    chooseLocale('en');
  });

  it('says what dommy is and leads into the docs', () => {
    expect(host.querySelector('h1')?.textContent).toBe('Real DOM. One write per change.');
    expect(host.querySelector('main a[href="/dommy/docs"]')?.textContent).toBe('Open the docs');
    expect(host.querySelector('main code')?.textContent).toBe('npm i @reely/dommy');
    expect(host.textContent).toContain('This page, its examples and their write counters are built with reely.');
  });

  it('leads to the API reference, on a page of its own', () => {
    const links = host.querySelectorAll('main a[href="/dommy/api"]');

    expect(Array.from(links, (link) => link.textContent)).toEqual(['API reference', 'API reference']);
    expect(host.querySelector('section#api')).toBeNull();
  });

  it('puts the first demo straight after the pitch, before the actions', () => {
    const [pitch, demo, docs] = ['h1 + p', 'main figure', 'main a[href="/dommy/docs"]'].map((selector) =>
      host.querySelector(selector)
    );

    expect(pitch && demo && pitch.compareDocumentPosition(demo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(demo && docs && demo.compareDocumentPosition(docs) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  describe('beside other libraries', () => {
    const rows = (): string[][] =>
      Array.from(section(host, 'compare').querySelectorAll('tbody tr'), (row) =>
        Array.from(row.querySelectorAll('th, td'), (cell) => cell.textContent ?? '')
      );

    it('sets each library against the same five questions', () => {
      expect(rows().map(([name]) => name)).toEqual([
        '@reely/dommy',
        'React',
        'Solid',
        'Preact + Signals',
        'VanJS',
        'Lit',
      ]);
      expect(rows().every((row) => row.length === 6)).toBe(true);
    });

    it('gives dommy the size the build measured, and the others the versions they were measured at', () => {
      expect(rows()[0]).toContain(measured.counterApp);
      expect(section(host, 'compare').querySelector('caption')?.textContent).toContain('React 19.3');
    });

    it('says when not to pick dommy, and leads on to the table for React and Solid users', () => {
      const compare = section(host, 'compare');

      expect(compare.querySelector('h3')?.textContent).toBe('When not to pick dommy');
      expect(compare.textContent).toContain('server rendering');
      expect(compare.querySelector('a[href$="#coming-from-react-or-solid"]')).not.toBeNull();
    });
  });

  it('speaks Russian once it is chosen, with every demo left as it was built', async () => {
    const keyed = section(host, 'lists').querySelector('ol');

    chooseLocale('ru');
    await textsLoaded();

    expect(host.querySelector('h1')?.textContent).toBe('Настоящий DOM. Одна запись на изменение.');
    expect(host.querySelector('main a[href="/dommy/docs"]')?.textContent).toBe('Открыть документацию');
    expect(section(host, 'lists').querySelector('h2')?.textContent).toBe('Строки переезжают, а не собираются заново');
    expect(section(host, 'numbers').querySelector('a[href="/dommy/docs/performance"]')?.textContent).toBe(
      'Размер и скорость'
    );
    expect(section(host, 'lists').querySelector('ol')).toBe(keyed);
    expect(section(host, 'compare').querySelector('h3')?.textContent).toBe('Когда dommy не стоит выбирать');
    expect(document.title).toBe('@reely/dommy: настоящий DOM, одна запись на изменение');
  });

  it('shows every example live beside its source, then the size and speed', () => {
    const examples = dommyExamples.map(({ id }) => section(host, id));

    expect(examples.every((example) => example.querySelector('figure') && example.querySelector('pre'))).toBe(true);
    expect(section(host, 'numbers').querySelector('td')?.textContent).toMatch(/^\d+\.\d kB$/);
  });

  it('animates the button a factory returned, and writes nothing to the DOM for it', async () => {
    const elements = section(host, 'elements');
    const animate = vi.fn();
    const add = elements.querySelector('button');
    if (!add) {
      throw new Error('No button');
    }
    add.animate = animate;
    await flushMutations();

    clickButton(elements, 'Add to cart');
    await flushMutations();

    expect(add).toBeInstanceOf(HTMLButtonElement);
    expect(animate).toHaveBeenCalledOnce();
    expect(writes(elements)).toEqual([0, 0, 0, 0]);
  });

  it('edits two text nodes per keystroke, as the signals example claims', async () => {
    const signals = section(host, 'signals');
    await flushMutations();

    typeInto(signals, 'gracehopper');
    await flushMutations();

    expect(signals.querySelector('figure p')?.textContent).toBe('example.com/@gracehopper');
    expect(signals.textContent).toContain('4 characters left');
    expect(writes(signals)).toEqual([2, 0, 0, 0]);
  });

  it('moves a row with the note typed into it, and counts moves, no new nodes', async () => {
    const lists = section(host, 'lists');
    const firstNote = lists.querySelector('input');
    typeInto(lists, 'check the typos');
    await flushMutations();

    clickButton(lists, 'Reverse');
    await flushMutations();
    const notes = Array.from(lists.querySelectorAll('input'));
    const [text, attributes, moved, nodes] = writes(lists);

    expect(notes.at(-1)).toBe(firstNote);
    expect(notes.at(-1)?.value).toBe('check the typos');
    expect(lists.querySelector('li')?.textContent).toContain('Release');
    expect([text, attributes, nodes]).toEqual([0, 0, 0]);
    expect(moved).toBeGreaterThan(0);
  });

  it('previews a placeholder address when empty, and one character in the singular', () => {
    const signals = section(host, 'signals');

    typeInto(signals, '');
    const empty = signals.querySelector('figure p')?.textContent;
    typeInto(signals, 'mariasilva2026');

    expect(empty).toBe('example.com/@you');
    expect(signals.textContent).toContain('1 character left');
    expect(signals.textContent).not.toContain('1 characters');
  });

  describe('the async example', () => {
    // the first search starts at render, so the page mounts again on the fake clock
    beforeEach(() => {
      vi.useFakeTimers();
      dispose();
      host = document.createElement('div');
      dispose = mount(host, () => <DommyPage />);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('shows only the answer to the latest query, and counts the late answers it dropped', async () => {
      const search = section(host, 'async');
      const idle = search.textContent;

      typeInto(search, 'e');
      typeInto(search, 'ef');
      typeInto(search, 'eff');
      await vi.advanceTimersByTimeAsync(answerDelay('eff'));
      const first = Array.from(search.querySelectorAll('li'), (item) => item.textContent);
      await vi.advanceTimersByTimeAsync(answerDelay('e'));

      expect(idle).toContain('Type to search 11 names');
      expect(answerDelay('e')).toBeGreaterThan(answerDelay('eff'));
      expect(first).toEqual(['effect']);
      expect(search.textContent).toContain('Answer to “eff”');
      expect(Array.from(search.querySelectorAll('li'), (item) => item.textContent)).toEqual(['effect']);
      expect(search.textContent).toContain('Late answers dropped: 2');
    });
  });
});
