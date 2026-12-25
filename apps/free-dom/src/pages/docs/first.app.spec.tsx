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
  Array.from(meter.querySelectorAll('li label'), (row) => row.textContent ?? '');

const addTodo = (meter: Element, title: string): void => {
  typeInto(meter, title);
  meter.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
};

describe('docs: your first app', () => {
  afterEach(() => {
    disposers.splice(0).forEach((dispose) => dispose());
    chooseLocale('en');
  });

  it('comes right after getting started', () => {
    expect(docTopics.slice(0, 2).map(({ slug }) => slug)).toEqual(['getting-started', 'first-app']);
    const page = render(() => <DocsPage slug='getting-started' />);

    expect(page.querySelector('a[rel="next"]')?.getAttribute('href')).toBe('/dommy/docs/first-app');
  });

  it('builds the app in five steps under the finished one', () => {
    const page = firstApp();

    expect(page.querySelector('h1')?.textContent).toBe('Your first app: a todo list');
    expect(Array.from(page.querySelectorAll('article h2'), (heading) => heading.textContent)).toEqual([
      '1. State is a signal',
      '2. A list is For',
      '3. Adding',
      '4. Ticking and removing',
      '5. Filtering is a computed',
      'Run it yourself',
    ]);
    expect(meters(page)).toHaveLength(5);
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
