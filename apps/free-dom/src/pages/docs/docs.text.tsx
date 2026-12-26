import { localized } from '../../i18n/localized';
import { measured } from '../../measure/measures';
import { packageHref } from '../../site/site.paths';
import { advancedText } from './advanced.text';
import { Code, DocLink, plain } from './docs.live';
import {
  aboutPageSource,
  factoriesSource,
  forecastSource,
  listsSource,
  listsTableSource,
  mountSource,
  noBuildText,
  productsSource,
  productsSpecSource,
  routingAnchorSource,
  routingSource,
  signalsSource,
  testingSource,
  tsconfigText,
} from './docs.snippets';
import { firstAppText } from './first.app.text';

import type { AdvancedExamples } from './advanced.examples';
import type { DocGroup, DocSlug } from './docs.topics';
import type { FirstAppExamples } from './first.app.examples';
import type { ListsExamples } from './lists.examples';
import type { RoutingExamples } from './routing.examples';

/** The words of one docs page: its question, the answer's lead, and the details after the demo. */
export interface TopicText {
  title: string;
  lead: string;
  Details: () => Node;
}

/** A topic that places live demos the page builds, so its details take them. */
export interface ExamplesText<Examples> extends Omit<TopicText, 'Details'> {
  Details: (examples: Examples) => Node;
}

const en = {
  /** Follows the topic's title in the tab. */
  documentTitle: 'reely docs',
  home: 'Docs',
  railLabel: 'Docs topics',
  /** Opens the rail folded away on a phone or a tablet. */
  allTopics: (count: number): string => `All topics (${count})`,
  /** The rail's way out to the game's article. */
  memory: 'Memory game, explained',
  groups: {
    start: 'Start',
    markup: 'Markup',
    reactivity: 'Reactivity',
    structure: 'Structure',
    deeper: 'Deeper',
    measure: 'Measure',
  } satisfies Record<DocGroup, string>,
  Keys: (): Node => (
    <>
      Use <kbd>←</kbd> and <kbd>→</kbd> to move between topics.
    </>
  ),
  missing: {
    title: (slug: string): string => `There is no topic “${slug}”`,
    lead: 'Pick a topic from the list, or start from the beginning.',
    start: 'Getting started',
  },
  onward: 'See it built step by step: reely evolution',
  topics: {
    'getting-started': {
      title: 'Getting started',
      lead: 'Install @reely/dommy, point JSX at it, and mount a view. The like button below is the whole program. Press Like: its write counter shows one text edit, because the number is one text node bound to a signal, and that node is all that changes.',
      Details: (): Node => (
        <>
          <h2>Install</h2>
          <Code caption='Terminal' source={plain('npm i @reely/dommy')} />
          <p>The package has no third-party dependencies and ships ES modules with TypeScript types.</p>
          <h2 id='set-up-jsx'>Set up JSX</h2>
          <Code caption='tsconfig.json' source={plain(tsconfigText)} />
          <p>
            For TypeScript 5.4 and newer. With 5.x the two module options are needed to find{' '}
            <code>@reely/dommy/jsx-runtime</code>.
          </p>
          <p>
            esbuild takes <code className='wraps'>--jsx=automatic --jsx-import-source=@reely/dommy</code>; Vite reads
            both options from <code>tsconfig.json</code>. JSX is optional: every tag is also a function, see{' '}
            <DocLink slug='elements'>Elements and JSX</DocLink>.
          </p>
          <h2>Mount a view</h2>
          <Code caption='main.tsx' source={mountSource} />
          <p>
            A <DocLink slug='signals'>signal</DocLink> is a value that remembers who reads it and updates them when it
            is written. <code>mount</code> renders once. After that, only the nodes bound to a signal change: in this
            view, a keystroke rewrites the one text node of the counter and nothing else. <code>unmount()</code> removes
            the view with every binding it made.
          </p>
          <p>
            The textarea writes with <code>message.set(text)</code>, the like button with <code>likes.value += 1</code>:
            both ways of writing a signal are first-class and mix freely.
          </p>
          <h2>Without a build step</h2>
          <p>
            For a small widget on a static site you need no bundler and no <code>npm</code>: an import map points the
            package name at a CDN. JSX has to be compiled, so here every element comes from its tag function.
          </p>
          <Code caption='index.html' source={plain(noBuildText)} />
          <p>
            One entry is enough: <a href='https://esm.sh'>esm.sh</a> fetches what dommy depends on by itself. The
            version is pinned, so a later release cannot change your page. Upload the file to any static host and open
            it; there are no types to check it, and the script is plain JavaScript.
          </p>
          <h2>From an empty Vite project</h2>
          <Code
            caption='Terminal: a new project'
            source={plain('npm create vite@latest my-app -- --template vanilla-ts\ncd my-app\nnpm i @reely/dommy')}
          />
          <p>
            Add the two JSX options above to <code>tsconfig.json</code>, rename <code>src/main.ts</code> to{' '}
            <code>src/main.tsx</code> and point the <code>script</code> in <code>index.html</code> at it, then put the
            view above in it: <code>npm run dev</code> shows it.
          </p>
          <h2>Turn on the warnings</h2>
          <p>
            With a logger, dommy tells you in the console about what it cannot do for you: a list rendered as text, a
            binding nobody will release, a <code>For</code> key used twice. Install it first, then hand it to dommy.
          </p>
          <Code caption='Terminal: the logger' source={plain('npm i -D @reely/logger')} />
          <Code
            caption='main.tsx: warnings'
            source={plain(
              "import { defineDommyConfig } from '@reely/dommy';\nimport { scopedLogger } from '@reely/logger';\n\ndefineDommyConfig({ useLogger: true, logger: scopedLogger(), warnUnowned: true });"
            )}
          />
          <h2 id='common-mistakes'>Common mistakes</h2>
          <ul>
            <li>
              A component runs once. <code>{'{count.value}'}</code>, <code>{'{`${count}`}'}</code> and{' '}
              <code>{'{`${count.value} left`}'}</code> are read once, when the view is built, and never change. Pass the
              signal, <code>{'{count}'}</code>, or a function, <code>{'{() => `${count} left`}'}</code>.
            </li>
            <li>
              <code>todos.value.push(todo)</code> changes the array but tells nobody: write a new one,{' '}
              <code>todos.value = [...todos.value, todo]</code>.
            </li>
            <li>
              A list is <code>For</code> with <code>by</code>, not <code>.map()</code> with <code>key</code>; a branch
              is <code>Show</code>, whose <code>when</code> takes a signal or a function, not a boolean.
            </li>
            <li>
              A cleanup goes to <code>onCleanup</code>: an effect that returns one does not type-check.
            </li>
          </ul>
        </>
      ),
    },
    'first-app': firstAppText,
    elements: {
      title: 'Elements and JSX',
      lead: 'Every HTML tag is a function that returns a real element: props first, children after. JSX compiles to the same calls, so both build the same nodes, once. The card below is plain JSX: the write counter shows the nodes it built at first render, and no writes after that, since nothing in it is bound.',
      Details: (): Node => (
        <>
          <h2 id='dom-names'>Props are DOM names</h2>
          <ul>
            <li>
              <code>className</code>, <code>htmlFor</code>, <code>tabIndex</code>; <code>value</code>,{' '}
              <code>checked</code> and other live state are set as properties, not attributes.
            </li>
            <li>
              <code className='wraps'>{"styles={{ marginTop: '1rem', '--accent': 'red' }}"}</code> sets inline styles,
              custom properties included.
            </li>
            <li>
              <code className='wraps'>{"aria={{ role: 'status', ariaLabel: 'Cart total' }}"}</code> sets{' '}
              <code>role</code> and <code>aria-*</code>. A true/false state, such as <code>ariaPressed</code>, also
              takes a boolean: <code>ariaPressed: on</code>.
            </li>
            <li>
              <code>onClick</code> and every other <code>on*</code> prop takes a function; the event and{' '}
              <code>event.currentTarget</code> are typed by the element. For listener options, pass{' '}
              <code className='wraps'>{'{ handleEvent, once, capture, passive, signal }'}</code>, and an array for
              several listeners. A string is never set as an inline handler.
            </li>
            <li>
              <code>elementRef</code> gets the element, typed by its tag: an object from{' '}
              <code>createObjectReference()</code> (<code>@reely/basics</code>), or a function.
            </li>
          </ul>
          <h2 id='attributes-vs-properties'>Attributes and properties</h2>
          <ul>
            <li>
              Set as properties, so a form or a player shows what you bound: <code>value</code>, <code>checked</code>,{' '}
              <code>selected</code>, <code>indeterminate</code>, <code>selectedIndex</code>, <code>muted</code>,{' '}
              <code>volume</code>, <code>currentTime</code>, <code>playbackRate</code>, the reset defaults (
              <code>defaultValue</code>, <code>defaultChecked</code>) and booleans such as <code>autoplay</code>.
            </li>
            <li>
              Everything else is an attribute, <code>list</code> included.
            </li>
            <li>
              <code>innerHTML</code> and <code>tagName</code> are not props. An object, such as a video’s{' '}
              <code>srcObject</code>, is set through <code>elementRef</code>.
            </li>
          </ul>
          <h2 id='text-stays-text'>Text stays text</h2>
          <p>
            Strings and numbers become text nodes, so user input can never turn into markup; keep it out of{' '}
            <code>script</code> and <code>style</code>, whose text runs or applies. A string under an <code>on*</code>{' '}
            name is dropped. URLs and <code>srcdoc</code> are written as given: check the protocol of a user’s{' '}
            <code>href</code> or <code>src</code>, or a <code>javascript:</code> URL runs. Do not spread an object from
            a server into props, since it chooses the names too.
          </p>
          <h2>An SVG title</h2>
          <p>
            <code>title</code> is an HTML tag too, so inside <code>svg</code> it is created as one and names nothing.
            Name a drawing with <code>aria</code>; give a shape an SVG <code>title</code> by appending one, made with{' '}
            <code>document.createElementNS</code>, in its <code>elementRef</code>.
          </p>
          <h2 id='factories-or-jsx'>Factories or JSX</h2>
          <p>
            A factory returns its exact type: <code>canvas()</code> is an <code>HTMLCanvasElement</code>. A JSX
            expression is a <code>Node</code>, whatever the tag, because TypeScript gives every JSX expression one type;
            when you need the element itself, take it from <code>elementRef</code>. SVG tags are created in the SVG
            namespace either way.
          </p>
          <p>
            The same small form both ways, a select and a checkbox. The props are the first argument, the children
            follow; leave the props out when there are none.
          </p>
          <Code caption='order.tsx' source={factoriesSource} />
        </>
      ),
    },
    components: {
      title: 'Components',
      lead: 'A component is a plain function of props, and it runs once. There is no re-render to schedule: what changes later changes through bindings, node by node. The card below is the one from Elements and JSX, now built by a LinkItem component called three times. Compare the write counters: a component adds no nodes of its own.',
      Details: (): Node => (
        <>
          <h2>What a component returns</h2>
          <p>
            A <code>ReelyNode</code>: a node, text, a number, a getter, nothing (<code>null</code>,{' '}
            <code>undefined</code>, a boolean) or a list of these. <code>children</code> are a <code>ReelyNode</code>{' '}
            too. A component that returns markup declares <code>(): Node</code>; one that may return text or nothing
            declares <code>(): ReelyNode</code>.
          </p>
          <h2>A JSX expression is a node</h2>
          <p>
            <code>{'<Card />'}</code> is always one <code>Node</code>, ready for <code>append</code>. A tag gives its
            element; a component that returns something else gives a <code>DocumentFragment</code> of it, like{' '}
            <code>{'<>…</>'}</code>. A fragment empties into its parent when it is inserted, so place it once; to move
            or remove it later, keep it inside an element or render it with <code>mount</code>.
          </p>
        </>
      ),
    },
    signals: {
      title: 'Signals',
      lead: 'A signal is a value that knows who reads it. A computed value derives from signals, an effect runs again when what it read changes, and all of it happens synchronously. Press +1 three times. The number is one text edit each time. The data-plan attribute follows a computed plan, empty, single or group, so it changes on the first two presses only: on the third, the computed returns group again and passes nothing on.',
      Details: (): Node => (
        <>
          <h2>The API</h2>
          <Code caption='signals.ts' source={signalsSource} />
          <ul>
            <li>
              <code>signal(value)</code> holds any value, a function included; <code>.value</code> reads and subscribes,{' '}
              <code>.peek()</code> reads without subscribing.
            </li>
            <li>
              <code>computed(fn)</code> runs <code>fn</code> when it is read after a change, and caches the result, a
              thrown error included.
            </li>
            <li>
              <code>effect(fn)</code> runs now and after every change it depends on; it returns the function that stops
              it. <code>onCleanup</code> inside it runs before the next run and when it stops.
            </li>
            <li>
              A write of an equal value (<code>Object.is</code>) changes nothing and runs nothing.
            </li>
          </ul>
          <h2>When an effect runs</h2>
          <ul>
            <li>
              At once when it is created, then before the write that changes what it read returns. A{' '}
              <code>computed</code> counts as changed only when its result differs.
            </li>
            <li>
              Effects run in the order they subscribed to what was written, usually the order of creation; the readers
              of one <code>computed</code> run together. What one of them writes runs other effects after it finishes,
              behind those already waiting.
            </li>
            <li>
              A run does not hear what it writes itself, directly or through a <code>computed</code>.{' '}
              <code>{'if (x.value < 10) x.value++'}</code> takes one step, not ten; an effect that read a computed and
              then wrote its source keeps the old value until the next write from outside. The callback of{' '}
              <code>subscribe</code> does hear its own writes.
            </li>
          </ul>
          <h2>Errors and cycles</h2>
          <p>
            What an effect throws, the write that ran it throws, after the other effects have run. Later errors of the
            same write are reported as uncaught, through <code>reportError</code>. An effect that threw stays
            subscribed; one whose first run threw is disposed.
          </p>
          <p>
            Effects that keep writing each other’s signals are a bug in the app: after 100 rounds the write throws a
            cycle error. Nothing is rolled back. Signals keep the last values written, the runs still waiting are
            dropped, and the effects stay subscribed, so the next write to the cycle starts it again.
          </p>
        </>
      ),
    },
    bindings: {
      title: 'Bindings',
      lead: 'A signal or any function in a child or a prop is bound: when the signals it reads change, dommy writes the new value to that one text node or attribute, and only when the value differs. Here a plain getter disables −1 at zero. Press +1: the write counter shows two attribute edits, data-plan and disabled. Press it again: the getter runs, still answers false, and disabled is not written.',
      Details: (): Node => (
        <>
          <h2>What can be bound</h2>
          <ul>
            <li>A child: the signal or getter becomes one text node whose text follows it.</li>
            <li>
              A prop, other than <code>on*</code>: <code>className</code>, <code>disabled</code>, a <code>styles</code>{' '}
              entry, an <code>aria</code> entry, a data attribute.
            </li>
          </ul>
          <h2>Values</h2>
          <p>
            A bound <code>null</code> or <code>undefined</code> removes the attribute; boolean props such as{' '}
            <code>hidden</code> and <code>disabled</code> take <code>true</code> and <code>false</code>. A function
            child renders text; to switch between whole nodes, use <DocLink slug='conditions'>Show</DocLink>.
          </p>
          <h2>Released with their view</h2>
          <p>
            Every binding belongs to the view that created it and is released when that view goes: by{' '}
            <code>unmount()</code>, a removed row of <code>For</code> or a hidden function branch of <code>Show</code>.
          </p>
        </>
      ),
    },
    batch: {
      title: 'Batch',
      lead: 'Effects and bindings run synchronously, after every write. batch applies several writes first and runs each binding once, when it returns. Press +1: it writes the tickets and the seats left, and the write counter shows two text edits, the number and the summary. The summary reads both signals, yet it is written once.',
      Details: (): Node => (
        <>
          <h2>When to batch</h2>
          <p>
            When one action writes several signals that the same view reads. Without <code>batch</code> this summary
            would be written twice per press: first with the new tickets and the old seats, then with both new. The view
            is correct after every write either way; with <code>batch</code> it is written once, with the final values.
          </p>
          <p>
            <code>batch(fn)</code> returns what <code>fn</code> returns. Batches nest: the outermost one runs the
            effects.
          </p>
          <h2>What runs when it ends</h2>
          <p>
            Each effect the writes reached runs once, with the final values, in the order of the writes. A signal put
            back to the value it had before the batch reruns nothing that read it. Inside the batch a signal and a{' '}
            <code>computed</code> already read the new values. <code>effect</code> called inside a batch still does its
            first run at once.
          </p>
          <p>
            If <code>fn</code> throws, the writes it made stay, their effects run, and its error is thrown; what those
            effects throw is reported as uncaught.
          </p>
        </>
      ),
    },
    lists: {
      title: 'Keyed lists',
      lead: 'For renders one row per key, once. When the items change, a row whose key stays keeps its nodes, and only the rows that changed places are moved. Press Update prices: the changed numbers are edited in place, Nodes moved counts only the rows that had to move, and Nodes added or removed stays at zero.',
      Details: ({ pipelineRuns }: ListsExamples): Node => (
        <>
          <h2>The props</h2>
          <Code caption='inbox.tsx' source={listsSource} />
          <ul>
            <li>
              <code>each</code>: a signal or a getter of an array. A plain array is a type error; in plain JavaScript
              its rows render once, with a warning.
            </li>
            <li>
              <code>by</code>: the key of an item. JSX keeps <code>key</code> for itself, so the prop has its own name.
            </li>
            <li>
              <code>children</code>: renders one row. <code>message()</code> and <code>index()</code> are getters that
              follow later updates of that key, so the row updates through its bindings instead of being built again.
            </li>
          </ul>
          <h2 id='table-rows'>Rows of a table</h2>
          <p>
            A table needs no wrapper: put <code>For</code> inside <code>&lt;tbody&gt;</code> and give each item a{' '}
            <code>&lt;tr&gt;</code>.
          </p>
          <Code caption='orders.table.tsx' source={listsTableSource} />
          <h2 id='keys-and-items'>Keys and items</h2>
          <p>
            Keys must differ: of the items with one key, only the first gets a row, and the only report is a warning
            through the dommy logger, when one is set. Items are compared by <code>Object.is</code>, so an item changed
            in place is not a change: its row can move, but it keeps showing what it showed. Give a changed item a new
            object.
          </p>
          <h2>What survives a reorder</h2>
          <p>
            A row that keeps its key keeps its nodes, so focus, text selection and input state inside it survive. New
            keys get new rows; removed rows go with their bindings. Only the fewest rows needed are moved: the ones
            outside the longest run that is already in order. That is why a stock that jumps from last to first costs
            one move, though every rank below it changes.
          </p>
          <h2 id='new-object-same-key'>A new object under the same key</h2>
          <p>
            A row is built once. A binding that reads <code>run()</code> follows the new object, but what the row made
            from the item while it was built, such as <code>{'run().steps.map(…)'}</code>, stays as it was. Press Re-run
            web: the attempt number is one text edit, the steps built once still say the test failed, and the ones under{' '}
            <code>Keyed</code> are new.
          </p>
          {pipelineRuns}
          <p>
            Put the part that depends on the object inside the row in{' '}
            <code className='wraps'>{'<Keyed value={run}>{(now) => …}</Keyed>'}</code>. It is built anew when the row
            gets another object, and only it: the write counter shows five nodes added or removed, the two old steps and
            the three new ones, while the rows and the other run stay. <code>Keyed</code> returns a fragment, so the row
            needs no wrapper element. It compares by <code>Object.is</code>: keep the objects of unchanged items, or
            give it the field, <code>{'value={() => run().steps}'}</code>. Where only a text or an attribute changes,
            reading <code>run()</code> inside the binding is enough.
          </p>
        </>
      ),
    },
    conditions: {
      title: 'Conditions',
      lead: 'Show renders children while when is truthy, and fallback otherwise. Only a change of truthiness switches the branch; while it stays, the branch stays and updates itself. Press Next stop a couple of times, then Deliver, and watch the write counter.',
      Details: (): Node => (
        <>
          <h2>The props</h2>
          <ul>
            <li>
              <code>when</code>: a signal or a getter; only a change of its truthiness switches the branch, so the stops
              above update the text without rebuilding it. A plain value, such as{' '}
              <code>
                when={'{'}count.value === 0{'}'}
              </code>
              , is a type error: write{' '}
              <code>
                when={'{'}() =&gt; count.value === 0{'}'}
              </code>
              . In plain JavaScript it is read once, with a warning through the dommy logger. The <code>value</code> of{' '}
              <code>Keyed</code> follows the same rule.
            </li>
            <li>
              <code>children</code> and <code>fallback</code>: a plain child or a function that builds a branch.{' '}
              <code>fallback</code> is optional; without it nothing is shown.
            </li>
          </ul>
          <h2 id='plain-child-or-function'>A plain child or a function</h2>
          <ul>
            <li>
              A plain child, as in the demo above, is cheap: it is built once, even if it is never shown. Hidden, it is
              only taken out of the page: the same nodes come back, and their bindings stay live until the view is
              disposed.
            </li>
            <li>
              A function is lazy: the branch is built each time it is shown and removed with its bindings and cleanups
              when it is hidden. It gets <code>when</code> as a getter of the truthy value:{' '}
              <code className='wraps'>{'{(user) => <p>{() => user().name}</p>}'}</code>. Use it also for a costly
              branch, or one that must start anew.
            </li>
          </ul>
          <p>
            A lone signal or getter counts as a function, so it is read once per show; for live text put it inside an
            element.
          </p>
          <p>
            Next stop is one text edit: the count of stops changes inside the paragraph that stays. Deliver makes{' '}
            <code>deliveredAt</code> truthy, so the fallback paragraph goes and the delivery plate comes, two nodes on
            the write counter. Send another brings the same fallback paragraph back, and it already reads five stops.
          </p>
          <h2 id='new-branch'>A new branch for a new value</h2>
          <p>
            <code>Show</code> keeps its branch while the truthiness stays. <code>Keyed</code> builds the branch anew,
            with new state, whenever its value changes:{' '}
            <code className='wraps'>{'<Keyed value={contact}>{(name) => <NotesForm name={name} />}</Keyed>'}</code>{' '}
            gives every contact an empty form.
          </p>
        </>
      ),
    },
    async: {
      title: 'Async',
      lead: 'Await shows the fallback while a promise is pending, then its result or its error. Give it a getter and it loads again when a signal it reads changes; only the latest promise ever renders. Press Refresh the rate: Asking the bank… stays until the answer comes, a little under a second later. Tick Keep the last rate while refreshing to see reload="keep": the old rate stays up until the new one replaces it.',
      Details: (): Node => (
        <>
          <h2>The props</h2>
          <ul>
            <li>
              <code>promise</code>: a promise, or a signal or getter of one. A getter is tracked: here it reads the
              request number, so every refresh loads again.{' '}
              <code>
                promise={'{'}load{'}'}
              </code>{' '}
              starts the load when the view renders.
            </li>
            <li>
              <code>children</code>: a function of the value, built once the promise resolves.
            </li>
            <li>
              <code>fallback</code>: shown while the promise is pending; nothing by default.
            </li>
            <li>
              <code>catch</code>: a function of the reason, as an <code>Error</code>. It is required, so a failure
              always has a view; JavaScript that leaves it out shows the error as text.
            </li>
          </ul>
          <h2 id='resource-getter'>A resource from a getter</h2>
          <p>
            A getter of the promise is all a resource needs: it reads the signals the request depends on, so a change
            loads again. The fallback shows while the new request runs, and an answer that comes late for the old one is
            dropped.
          </p>
          <Code caption='forecast.tsx' source={forecastSource} />
          <h2 id='latest-promise'>Only the latest promise</h2>
          <p>
            Press Refresh the rate twice, quickly, while the bank is still answering: the first of the two never shows,
            its answer is dropped. A promise that settles after the view is taken down renders nothing either. The third
            request fails with The bank timed out. Press again, and that is the retry: the getter reads the request
            number, so a new number is a new request.
          </p>
          <p>
            Watch Nodes added or removed: every refresh after the first adds 4, as the result goes and the fallback
            comes, then the other way round.
          </p>
        </>
      ),
    },
    lifecycle: {
      title: 'Mount and cleanup',
      lead: 'mount appends a view and returns the function that takes it down: the nodes go, and every binding, effect and cleanup created while rendering it is released. onCleanup adds your own release.',
      Details: (): Node => (
        <>
          <h2>onCleanup</h2>
          <p>
            Register what the view started: a timer, an animation frame, an observer, an outside subscription. Press
            Mount a stopwatch: the view starts a timer, and Timers running reads 1. Press Stop and unmount: the count
            goes back to 0, because the cleanup the stopwatch registered ran and cleared its timer.
          </p>
          <h2>Who takes a view down</h2>
          <p>
            What a view releases is held by its owner: the list of its bindings, effects and cleanups. Every mount,
            branch and row has one of its own; see{' '}
            <DocLink slug='advanced' at='what-an-owner-releases'>
              what an owner releases
            </DocLink>
            .
          </p>
          <ul>
            <li>
              <code>unmount()</code>, the function <code>mount</code> returned.
            </li>
            <li>
              <code>For</code>, for a row whose key is gone; <code>Show</code>, <code>Keyed</code> and{' '}
              <code>Await</code>, for the branch they hide.
            </li>
            <li>An effect, before its next run and when it is stopped.</li>
          </ul>
          <p>
            A test can check that a view released everything: <DocLink slug='testing'>Testing a view</DocLink>.
          </p>
        </>
      ),
    },
    routing: {
      title: 'Routing',
      lead: 'defineRoutes turns path patterns into the routes of an app: an address gets the page of the first route that matches and answers. Press the addresses below.',
      Details: ({ catalogue }: RoutingExamples): Node => (
        <>
          <ul>
            <li>
              <code>/products/42</code> hands its id to the page.
            </li>
            <li>
              <code>/cart</code> takes a moment, as a page behind <code>import()</code> would.
            </li>
            <li>
              <code>/orders/7</code> falls through to <code>/*rest</code>.
            </li>
            <li>
              <code>Router</code>, from <code>@reely/dommy/router</code>, does the same for the address bar: it shows
              the page and follows links, back and forward, without loading the document.
            </li>
            <li>
              It is <code>@reely/router</code> in a component; that package works in an app without dommy too.
            </li>
          </ul>
          <h2 id='patterns'>Patterns and params</h2>
          <ul>
            <li>
              <code>:id</code> takes one segment of the path, <code>*rest</code> the rest of it; both reach the route
              decoded and typed, so <code>{'({ id })'}</code> compiles for <code>/products/:id</code> and a name the
              pattern lacks does not.
            </li>
            <li>
              The routes are tried in order. A route that answers <code>undefined</code> passes the path on: the site’s{' '}
              <code>/:name</code> answers only for a package and leaves the rest to <code>/*rest</code>.
            </li>
            <li>
              A route can answer with a promise of its page, so a page behind <code>import()</code> ships in its own
              chunk and loads when it is first opened.
            </li>
          </ul>
          <h2 id='the-router'>The router</h2>
          <Code caption='main.tsx' source={routingSource} />
          <Code caption='about.page.tsx' source={aboutPageSource} />
          <ul>
            <li>
              It takes over a plain click on a link of the site (no modifier, no <code>target</code>, no{' '}
              <code>download</code>, no <code>rel="external"</code>); a link to a place on the page is left to the
              browser.
            </li>
            <li>
              The page shown stays until the next one has loaded, and only the latest move counts: a slow page overtaken
              by a quicker click never shows.
            </li>
            <li>
              A new page starts at the top, or at the place its URL names, with focus on its heading; back and forward
              return to where the reader had scrolled, with focus on what is in view there.
            </li>
            <li>
              <code>catch</code> is required, as on <code>Await</code>: a page that fails to load, and a path no route
              answers, still have a view.
            </li>
          </ul>
          <p>
            That place has to be in the page when it is shown. For an anchor inside loaded data, load the data in the
            route, an <code>async</code> one, not with <code>Await</code> inside the page.
          </p>
          <Code caption='orders.tsx' source={routingAnchorSource} />
          <h2 id='list-and-details'>A list and its details</h2>
          <p>
            A list links to <code>/items/:id</code>, and that route is <code>async</code>: the list stays until the item
            has loaded, while <code>pageLoading()</code> says one is coming. A failed load reaches <code>catch</code>,
            where a link to the same address tries again; the kettle fails the first time. An id the server does not
            know gets a page that says so.
          </p>
          <p>
            Scroll the list, open an item and press Back to the list: you are where you were. The button is{' '}
            <code>history.back()</code>, the browser’s own Back; a link to <code>/</code> would be a new visit, at the
            top. Delivery, beside a name, lands on <code>#delivery</code> in the loaded page. With the browser’s history
            the router does both by itself; this demo keeps its address in memory, so the page around it does them.
          </p>
          {catalogue}
          <h2>Links and the page shown</h2>
          <ul>
            <li>
              <code>href(pattern, params)</code> fills a route’s pattern in, encoded and typed from it: links and routes
              share one path. This site keeps its patterns in one object; the routes are its keys, the links come from{' '}
              <code>href</code>.
            </li>
            <li>
              <code>currentPath()</code> is the path of the page shown, read like a signal: a menu’s{' '}
              <code>aria-current</code> follows every move. <code>pageLoading()</code> says the next page is loading,
              for a progress bar anywhere in the app.
            </li>
            <li>
              <code>navigate(url)</code> moves from code; a move to the URL already shown adds no history entry, and{' '}
              <code>{'{ replace: true }'}</code> takes the place of the entry left, as a redirect does.
            </li>
            <li>
              A route gets the query after its params: <code>{"'/search': (_params, query) => …"}</code>.
            </li>
          </ul>
          <h2 id='url-search'>Search kept in the address</h2>
          <p>
            Put <code>q</code> in <code>keep</code>, write each keystroke with{' '}
            <code>{'navigate(url, { replace: true })'}</code> and show the results from{' '}
            <code>currentQuery().get('q')</code>. The page is not built again, so the input keeps the focus, and a
            copied link opens the same search.
          </p>
          <Code caption='products.search.tsx' source={productsSource} />
          <p>
            A kept <code>q</code> follows the reader to every page: after a search, a link to <code>/about</code> opens{' '}
            <code>/about?q=lamp</code>. Where a link should drop it, name it empty: <code>/about?q=</code>.
          </p>
          <p>
            A search that asks a server should wait until the typing stops:{' '}
            <DocLink slug='advanced' at='search'>
              Search as you type
            </DocLink>
            .
          </p>
          <p>
            A router inside part of the page, the loading state and apps without dommy:{' '}
            <a href={packageHref('router')}>@reely/router</a>.
          </p>
          <p>
            This site runs on it: every page but the home page is a separate chunk, downloaded when it is first opened.
          </p>
        </>
      ),
    },
    advanced: advancedText,
    testing: {
      title: 'Testing a view',
      lead: 'A test needs no browser and no helper library: mount the view on an element, write a signal, read the DOM. Bindings run synchronously, so there is nothing to await. Press Add a ticket: two text edits, the writes the test below counts.',
      Details: (): Node => (
        <>
          <h2>Set up Vitest</h2>
          <Code caption='Terminal' source={plain('npm i -D vitest jsdom @reely/signals')} />
          <Code caption='vitest.config.mjs' source={plain("export default {\n  test: { environment: 'jsdom' },\n};")} />
          <p>
            JSX in tests needs the same two options as the app (see{' '}
            <DocLink slug='getting-started'>Getting started</DocLink>). A single file can name its environment in a
            comment on its first line instead, as the test below does.
          </p>
          <h2>The test</h2>
          <Code caption='ticket.total.spec.tsx' source={testingSource} />
          <ul>
            <li>
              <code>mount</code> on a detached element is enough, and <code>button.click()</code> runs its handler
              there.
            </li>
            <li>
              <code>writesOf</code> asks a <code>MutationObserver</code> for the records of one change: which kind of
              write, and on which node.
            </li>
            <li>
              <code>subscriberCount</code>, from <code>@reely/signals/testing</code>, says who still reads a signal.
              After <code>dispose()</code> it is 0, or the view left something behind.
            </li>
          </ul>
          <h2 id='routed-pages'>Test a routed page</h2>
          <p>
            jsdom has <code>location</code> and <code>history</code>, so the browser’s router runs in a test as it is.
            Set the address, mount <code>{'<App />'}</code>, and read the DOM and <code>location</code>. This is the
            spec of{' '}
            <DocLink slug='routing' at='url-search'>
              the search kept in the address
            </DocLink>
            .
          </p>
          <Code caption='products.search.spec.tsx' source={productsSpecSource} />
          <p>
            <code>currentPath()</code>, <code>currentQuery()</code>, <code>navigate()</code> and{' '}
            <code>pageLoading()</code> follow only the browser’s router, so a page that uses them is tested this way.
          </p>
          <p>
            A view whose links and pages need none of them can take a history in memory:{' '}
            <code>{'<Router history={history}>'}</code> with <code>{"const history = memoryHistory('/orders')"}</code>,
            and <code>followLinks(host, history.navigate)</code> for its links. Read <code>history.path()</code> and{' '}
            <code>history.query()</code>. Its <code>history.url()</code> starts with <code>https://reely.invalid</code>:
            a URL needs an origin, and <code>.invalid</code> is a name reserved never to exist.
          </p>
        </>
      ),
    },
    performance: {
      title: 'Size and speed',
      lead: 'Press Start: five hundred stocks rank again by today’s change four times a second, and every update is timed in your browser, from the write to the finished layout. Then tick New keys every update and see what it costs to rebuild every row instead of moving it.',
      Details: (): Node => (
        <>
          <h2>Size</h2>
          <table>
            <caption>What an app ships of @reely/dommy, minified and gzipped</caption>
            <thead>
              <tr>
                <th scope='col'>App</th>
                <th scope='col'>gzip</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope='row'>Signals only</th>
                <td>{measured.signalsOnly}</td>
              </tr>
              <tr>
                <th scope='row'>
                  JSX with <code>For</code>, <code>Show</code> and <code>mount</code>
                </th>
                <td>{measured.jsxApp}</td>
              </tr>
              <tr>
                <th scope='row'>The whole package</th>
                <td>{measured.wholePackage}</td>
              </tr>
            </tbody>
          </table>
          <p>
            Measured by the site's build on the package built in the repo, bundled with esbuild. There are no
            third-party runtime dependencies, and the package is tree-shakeable: what an app does not import, it does
            not ship.
          </p>
          <h2>Speed</h2>
          <p>
            The demo above times every price update in your browser, from the write to the finished layout. Median and
            95th percentile appear once twenty updates are timed, and each setting of Stocks and of the keys is timed
            from scratch. Its numbers are the ones that count: they come from your machine, not from ours.
          </p>
        </>
      ),
    },
  } satisfies Record<Exclude<DocSlug, 'advanced' | 'first-app' | 'lists' | 'routing'>, TopicText> & {
    advanced: ExamplesText<AdvancedExamples>;
    'first-app': ExamplesText<FirstAppExamples>;
    lists: ExamplesText<ListsExamples>;
    routing: ExamplesText<RoutingExamples>;
  },
};

/** The words of the docs: the rail, the pages around the demos, and every topic. */
export type DocsText = typeof en;

export const docsText = localized(en, () => import('./docs.text.ru').then((module) => module.ru));
