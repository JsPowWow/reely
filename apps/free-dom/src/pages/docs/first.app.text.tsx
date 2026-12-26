import { packageHref, todoExample } from '../../site/site.paths';
import { DocLink } from './docs.live';

import type { ExamplesText } from './docs.text';
import type { FirstAppExamples } from './first.app.examples';

export const firstAppText: ExamplesText<FirstAppExamples> = {
  title: 'Your first app: a todo list',
  lead: 'The finished app is below: add a task, tick it, remove it, filter the list. Tick a box and read the write counter: one attribute edit strikes the row through and one text edit updates the count. The six steps after it build it and make it remember.',
  Details: ({ state, list, adding, toggling, saving }: FirstAppExamples): Node => (
    <>
      <h2>1. State is a signal</h2>
      <p>
        A <DocLink slug='signals'>signal</DocLink> is a value that remembers who reads it and updates them when it is
        written; the list lives in one, made by <code>signal</code>. A function in the markup,{' '}
        <code>{'{() => …}'}</code>, is bound: it runs again when the signals it reads change, and writes one node. The
        component itself runs once, so <code>{'{todos.value.length}'}</code> written straight into the markup would show
        its first value for ever: pass the signal or a function (more in{' '}
        <DocLink slug='getting-started' at='common-mistakes'>
          common mistakes
        </DocLink>
        ).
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
      <p>
        <code>todo</code> is a getter. Read it inside a function, <code>{'{() => todo().title}'}</code>, and the row
        shows the new title when the list gets another object under the same <code>id</code>;{' '}
        <code>{'{todo().title}'}</code> would keep the first one. Step 4 takes the parts out once, which is right there:
        a task keeps its title, and what changes, <code>done</code>, is a signal.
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
        reads it changes; the list is not touched. Removing is a new list without the task. The button pressed goes with
        its row, so <code>remove</code> moves the focus to the next row’s button, or the one before; with no row left,
        to the list here, and to the field in the whole app.
      </p>
      {toggling}
      <h2>5. Filtering is a computed</h2>
      <p>
        The filter is one more signal. <code>visible</code> and <code>remaining</code> are <code>computed</code> from it
        and the list, so nothing has to be kept in step by hand, and <code>For</code> shows <code>visible</code>.{' '}
        <code>Show</code> puts a line up when there is nothing to show. Under a filter a tick takes its row away too, so
        the finished app hands the focus to the next row’s box, or the one before, or the field. The app at the top of
        this page is this step, and its listing opens on these lines.
      </p>
      <h2 id='saving'>6. Keep it across reloads</h2>
      <p>
        A signal cannot go into <code>localStorage</code> as it is: <code>JSON.stringify</code> writes only its value,
        so <code>done</code> would come back as a plain <code>true</code> with no <code>.value</code>. Store plain data,{' '}
        <code>{'{ id, title, done }'}</code>, and build the signals again on the way in.
      </p>
      <p>
        An <code>effect</code> saves. It reads the list and every <code>done</code>, so adding, ticking and removing
        each run it again. Ids go on from the highest one stored. Tick a task, then reload the page.
      </p>
      {saving}
      <p>
        This needs nothing beyond <code>@reely/dommy</code>. <code>persisted</code> from{' '}
        <a href={packageHref('dommy-kit')}>@reely/dommy-kit</a> is a second package that does the storing for one
        signal: it also follows other tabs, and survives a storage that is full or blocked. It would still hold the
        plain data, not the signals.
      </p>
      <h2>Run it yourself</h2>
      <p>
        <a href={todoExample.stackBlitz}>Open in StackBlitz</a> to edit it in the browser, or read{' '}
        <a href={todoExample.github}>the example on GitHub</a>: a Vite and TypeScript project on the published{' '}
        <code>@reely/dommy</code>, saving included, started with <code>npm install</code> and <code>npm run dev</code>.
      </p>
    </>
  ),
};
