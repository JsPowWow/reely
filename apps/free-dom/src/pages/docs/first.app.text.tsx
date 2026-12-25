import { todoExample } from '../../site/site.paths';

import type { ExamplesText } from './docs.text';
import type { FirstAppExamples } from './first.app.examples';

export const firstAppText: ExamplesText<FirstAppExamples> = {
  title: 'Your first app: a todo list',
  lead: 'The finished app is below: add a task, tick it, remove it, filter the list. Tick a box and read the write counter: one attribute edit strikes the row through and one text edit updates the count. The five steps after it build it.',
  Details: ({ state, list, adding, toggling }: FirstAppExamples): Node => (
    <>
      <h2>1. State is a signal</h2>
      <p>
        <code>signal</code> holds the list. A function in the markup, <code>{'{() => …}'}</code>, is bound: it runs
        again when the signals it reads change, and writes one node. The component itself runs once.
      </p>
      {state}
      <p>
        The list is replaced, not changed: <code>push</code> would tell nobody.
      </p>
      <h2>2. A list is For</h2>
      <p>
        <code>For</code> renders one row per key, <code>by</code> the task’s <code>id</code>. When the list changes, a
        row whose key stays keeps its nodes: reversing moves them and builds none.
      </p>
      {list}
      <h2>3. Adding</h2>
      <p>
        The input writes what is typed into a <code>draft</code> signal, and shows it back through <code>value</code>.
        Submitting the form adds a task with a new <code>id</code> and empties the draft, so only the new row is built.
      </p>
      {adding}
      <h2>4. Ticking and removing</h2>
      <p>
        <code>done</code> is a signal of its own in each task. A tick writes that one signal, and only the row that
        reads it changes; the list is not touched. Removing is a new list without the task.
      </p>
      {toggling}
      <h2>5. Filtering is a computed</h2>
      <p>
        The filter is one more signal. <code>visible</code> and <code>remaining</code> are <code>computed</code> from it
        and the list, so nothing has to be kept in step by hand, and <code>For</code> shows <code>visible</code>.{' '}
        <code>Show</code> puts a line up when there is nothing to show. The app at the top of this page is this step,
        and its listing opens on these lines.
      </p>
      <h2>Run it yourself</h2>
      <p>
        <a href={todoExample.stackBlitz}>Open in StackBlitz</a> to edit it in the browser, or read{' '}
        <a href={todoExample.github}>the example on GitHub</a>: a Vite and TypeScript project on the published{' '}
        <code>@reely/dommy</code>, started with <code>npm install</code> and <code>npm run dev</code>.
      </p>
    </>
  ),
};
