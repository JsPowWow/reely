import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

import { mount } from '@reely/dommy';

import { chooseLocale } from '../../i18n/locale';
import { textsLoaded } from '../../i18n/localized';
import { todoExample } from '../../site/site.paths';
import { clickButton, flushMutations, readWrites, tick, typeInto } from '../../testing/dom.testing';
import { DommyPage } from '../dommy/dommy.page';
import { DocsPage } from './docs.page';
import { docTopics } from './docs.topics';

const disposers: VoidFunction[] = [];

const render = (view: () => Node): HTMLElement => {
  const host = document.createElement('div');
  disposers.push(mount(host, view));
  return host;
};

const firstApp = (): HTMLElement => render(() => <DocsPage slug='first-app' />);

const meters = (page: Element): Element[] => Array.from(page.querySelectorAll('figure'));

/** Text edits, attribute edits, nodes moved, nodes added or removed. */
const writes = (meter: Element): number[] =>
  readWrites(meter)
    .slice(1)
    .map((count) => Number.parseInt(count, 10));

const rows = (meter: Element): string[] =>
  Array.from(meter.querySelectorAll('li label'), (row) => row.textContent?.trim() ?? '');

const addTodo = (meter: Element, title: string): void => {
  typeInto(meter, title);
  meter.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
};

describe('docs: your first app', () => {
  afterEach(() => {
    disposers.splice(0).forEach((dispose) => dispose());
    localStorage.clear();
    chooseLocale('en');
  });

  it('comes right after getting started', () => {
    expect(docTopics.slice(0, 2).map(({ slug }) => slug)).toEqual(['getting-started', 'first-app']);
    const page = render(() => <DocsPage slug='getting-started' />);

    expect(page.querySelector('a[rel="next"]')?.getAttribute('href')).toBe('/dommy/docs/first-app');
  });

  it('builds the app in six steps under the finished one', () => {
    const page = firstApp();

    expect(page.querySelector('h1')?.textContent).toBe('Your first app: a todo list');
    expect(Array.from(page.querySelectorAll('article h2'), (heading) => heading.textContent)).toEqual([
      '1. State is a signal',
      '2. A list is For',
      '3. Adding',
      '4. Ticking and removing',
      '5. Filtering is a computed',
      '6. Keep it across reloads',
      'Run it yourself',
    ]);
    expect(meters(page)).toHaveLength(6);
  });

  it('says the rule a component runs once by, and links to the mistakes it prevents', () => {
    const page = firstApp();

    expect(page.querySelector('article')?.textContent).toContain('The component itself runs once, so');
    expect(page.querySelector('article a[href="/dommy/docs/getting-started#common-mistakes"]')).not.toBeNull();
    expect(page.querySelector('article a[href="/dommy/docs/signals"]')).not.toBeNull();
  });

  it('adds a task and counts what is left', () => {
    const [app] = meters(firstApp());

    addTodo(app, '  Wash the car ');
    addTodo(app, '   ');

    expect(rows(app)).toEqual(['Buy tyres', 'Check the fuel', 'Wash the car']);
    expect(app.textContent).toContain('3 left');
  });

  it('ticks a task with one attribute edit and one text edit, the other rows untouched', async () => {
    const [app] = meters(firstApp());

    tick(app.querySelector('li') ?? app);
    await flushMutations();

    expect(app.textContent).toContain('1 left');
    expect(writes(app)).toEqual([1, 1, 0, 0]);
  });

  it('filters, removes and says when nothing is left to show', () => {
    const [app] = meters(firstApp());
    tick(app.querySelector('li') ?? app);

    clickButton(app, 'Done');
    const done = rows(app);
    clickButton(app, 'Active');
    const active = rows(app);
    clickButton(app, 'Remove');

    expect([done, active]).toEqual([['Buy tyres'], ['Check the fuel']]);
    expect(rows(app)).toEqual([]);
    expect(app.textContent).toContain('Nothing here.');
  });

  it.each([
    ['the finished app', 0],
    ['step 4', 4],
    ['step 6', 5],
  ])(
    'keeps the focus in %s when its row is removed: the next row, the one before, then what holds the list',
    (_, at) => {
      const page = firstApp();
      document.body.append(page);
      const demo = meters(page)[at];
      const buttons = (): HTMLButtonElement[] => Array.from(demo.querySelectorAll('li button'));
      const focused = (): string | null | undefined =>
        document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName;
      const remove = (index: number): string | null | undefined => {
        buttons()[index]?.focus();
        buttons()[index]?.click();
        return focused();
      };
      if (demo.querySelector('form')) {
        addTodo(demo, 'Wash the car');
      }

      const titles = rows(demo);

      expect(remove(0)).toBe(`Remove ${titles[1]}`);
      if (titles.length === 3) {
        expect(remove(1)).toBe(`Remove ${titles[1]}`);
      }
      expect(remove(0)).toBe(demo.querySelector('form') ? 'New todo' : 'UL');
      page.remove();
    }
  );

  it.each([
    ['Active', false],
    ['Done', true],
  ])(
    'keeps the focus in the app when a tick takes the row out of "%s": the next row, the one before, then the field',
    (filter, ticked) => {
      const page = firstApp();
      document.body.append(page);
      const [app] = meters(page);
      addTodo(app, 'Wash the car');
      const boxes = (): HTMLInputElement[] => Array.from(app.querySelectorAll('li input'));
      if (ticked) {
        boxes().forEach((box) => box.click());
      }
      clickButton(app, filter);
      const titles = rows(app);
      const focused = (): string | null | undefined =>
        document.activeElement?.closest('li')?.textContent?.replace('Remove', '') ??
        document.activeElement?.getAttribute('aria-label');
      const toggle = (index: number): string | null | undefined => {
        boxes()[index]?.focus();
        boxes()[index]?.click();
        return focused();
      };

      expect(toggle(1)).toBe(titles[2]);
      expect(toggle(1)).toBe(titles[0]);
      expect(toggle(0)).toBe('New todo');
      page.remove();
    }
  );

  it('leaves the focus on the box when its row stays', () => {
    const page = firstApp();
    document.body.append(page);
    const box = meters(page)[0].querySelector<HTMLInputElement>('li input');
    box?.focus();

    box?.click();

    expect(document.activeElement).toBe(box);
    page.remove();
  });

  it('has a live demo for each of the first four steps', async () => {
    const [, state, list, adding, ticking] = meters(firstApp());

    clickButton(state, 'Add one');
    clickButton(list, 'Reverse');
    addTodo(adding, 'Wash the car');
    tick(ticking.querySelector('li') ?? ticking);
    await flushMutations();

    expect(state.textContent).toContain('Tasks: 2');
    expect(Array.from(list.querySelectorAll('li'), (row) => row.textContent)).toEqual([
      'Clean the visor',
      'Check the fuel',
      'Buy tyres',
    ]);
    expect(Array.from(adding.querySelectorAll('li'), (row) => row.textContent)).toEqual(['Buy tyres', 'Wash the car']);
    expect(writes(ticking)).toEqual([0, 1, 0, 0]);
  });

  it('brings the list and its done states back after a reload, in the last step', () => {
    const saving = (): Element => meters(firstApp())[5];
    const before = saving();
    addTodo(before, 'Wash the car');
    tick(before.querySelectorAll('li')[1] ?? before);
    clickButton(before, 'Remove');
    disposers.splice(0).forEach((dispose) => dispose());

    const after = saving();

    expect(rows(after)).toEqual(['Check the fuel', 'Wash the car']);
    expect(Array.from(after.querySelectorAll('input[type="checkbox"]'), (box) => box.matches(':checked'))).toEqual([
      true,
      false,
    ]);
    addTodo(after, 'Call Mia');
    expect(Array.from(after.querySelectorAll('li'), (row) => row.textContent)).toHaveLength(3);
  });

  it('does the same in the example on GitHub', async () => {
    const example = import.meta.glob('../../../../../examples/todo/src/main.tsx');
    const load = async (): Promise<void> => {
      vi.resetModules();
      document.body.replaceChildren();
      await Object.values(example)[0]?.();
    };
    await load();
    addTodo(document.body, 'Wash the car');
    tick(document.body.querySelector('li') ?? document.body);

    await load();

    expect(rows(document.body)).toEqual(['Buy tyres', 'Check the fuel', 'Wash the car']);
    expect(document.body.textContent).toContain('2 left');
    const next = document.body.querySelector<HTMLButtonElement>('li button');
    next?.focus();
    next?.click();
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Remove Check the fuel');
    document.body.replaceChildren();
  });

  it('sends the reader on to StackBlitz and to the example on GitHub', () => {
    const page = firstApp();

    expect(page.querySelector(`article a[href="${todoExample.stackBlitz}"]`)).not.toBeNull();
    expect(page.querySelector(`article a[href="${todoExample.github}"]`)).not.toBeNull();
  });

  it('links an example that is in the repository, also from the dommy page', () => {
    const root = resolve(import.meta.dirname, '../../../../..');
    const page = render(() => <DommyPage />);

    expect(todoExample.stackBlitz).toBe('https://stackblitz.com/github/JsPowWow/reely/tree/main/examples/todo');
    expect(todoExample.github).toBe('https://github.com/JsPowWow/reely/tree/main/examples/todo');
    expect(existsSync(resolve(root, 'examples/todo/src/main.tsx'))).toBe(true);
    expect(page.querySelector(`main a[href="${todoExample.stackBlitz}"]`)?.textContent).toBe('Try it in StackBlitz');
  });

  it('speaks Russian and keeps what the reader typed', async () => {
    const page = firstApp();
    const [app] = meters(page);
    addTodo(app, 'Wash the car');

    chooseLocale('ru');
    await textsLoaded();

    expect(page.querySelector('h1')?.textContent).toBe('Первое приложение: список дел');
    expect(rows(app)).toEqual(['Купить шины', 'Проверить топливо', 'Wash the car']);
    expect(app.textContent).toContain('Осталось: 3');
    expect(document.title).toBe('Первое приложение: список дел | документация reely');
  });
});
