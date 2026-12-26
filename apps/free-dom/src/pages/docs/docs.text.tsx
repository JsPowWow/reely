import { localized } from '../../i18n/localized';
import { measured } from '../../measure/measures';
import { packageHref, sitePaths } from '../../site/site.paths';
import { Code, DocLink, plain } from './docs.live';
import {
  derivationSource,
  errorsSource,
  factoriesSource,
  forecastSource,
  granularitySource,
  listsSource,
  mountSource,
  noBuildText,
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
            <code>mount</code> renders once. After that, only the nodes bound to a signal change: in this view, a
            keystroke rewrites the one text node of the counter and nothing else. <code>unmount()</code> removes the
            view with every binding it made.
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
          <Code
            caption='main.tsx: warnings'
            source={plain(
              "import { defineDommyConfig } from '@reely/dommy';\nimport { scopedLogger } from '@reely/logger';\n\ndefineDommyConfig({ useLogger: true, logger: scopedLogger(), warnUnowned: true });"
            )}
          />
          <p>
            With <code>npm i -D @reely/logger</code>, dommy tells you in the console about what it cannot do for you: a
            list rendered as text, a binding nobody will release, a <code>For</code> key used twice.
          </p>
          <h2>Coming from React</h2>
          <ul>
            <li>
              <code>{'{count.value}'}</code> and <code>{'{`${count.value} left`}'}</code> are read once, when the view
              is built. Pass the signal, <code>{'{count}'}</code>, or a function,{' '}
              <code>{'{() => `${count.value} left`}'}</code>.
            </li>
            <li>
              <code>todos.value.push(todo)</code> changes the array but tells nobody: write a new one,{' '}
              <code>todos.value = [...todos.value, todo]</code>.
            </li>
            <li>
              A list is <code>For</code> with <code>by</code>, not <code>.map()</code> with <code>key</code>; a branch
              is <code>Show</code>, whose <code>when</code> takes a signal or a function.
            </li>
            <li>
              A cleanup goes to <code>onCleanup</code>: an effect that returns one does not type-check.
            </li>
          </ul>
          <p>
            The rest, React and Solid side by side:{' '}
            <a href='https://github.com/JsPowWow/reely/tree/main/packages/dommy#coming-from-react-or-solid'>
              the dommy README
            </a>
            .
          </p>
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
            A <code>ReelyNode</code>, the counterpart of React’s <code>ReactNode</code>: a node, text, a number, a
            getter, nothing (<code>null</code>, <code>undefined</code>, a boolean) or a list of these.{' '}
            <code>children</code> are a <code>ReelyNode</code> too. A component that returns markup declares{' '}
            <code>(): Node</code>; one that may return text or nothing declares <code>(): ReelyNode</code>.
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
              Effects run in the order they subscribed to what was written, usually the order of creation; the readers of
              one <code>computed</code> run together. What one of them writes runs other effects after it finishes, behind those already waiting.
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
              <code>each</code>: a signal or a getter of an array.
            </li>
            <li>
              <code>by</code>: the key of an item. JSX keeps <code>key</code> for itself, so the prop has its own name.
            </li>
            <li>
              <code>children</code>: renders one row. <code>message()</code> and <code>index()</code> are getters that
              follow later updates of that key, so the row updates through its bindings instead of being built again.
            </li>
          </ul>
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
              above update the text without rebuilding it.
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
      lead: 'defineRoutes turns path patterns into the routes of an app: an address gets the page of the first route that matches and answers. Press the addresses below: /products/42 hands its id to the page, /cart takes a moment, as a page behind import() would, and /orders/7 falls through to /*rest. Router, from @reely/dommy/router, does the same for the address bar: it shows the page and follows links, back and forward, without loading the document. It is @reely/router in a component; that package works in an app without dommy too.',
      Details: (): Node => (
        <>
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
              return to where the reader had scrolled.
            </li>
            <li>
              <code>catch</code> is required, as on <code>Await</code>: a page that fails to load, and a path no route
              answers, still have a view.
            </li>
          </ul>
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
            <li>
              Search as you type: put <code>q</code> in <code>keep</code>, write each keystroke with{' '}
              <code>{'navigate(url, { replace: true })'}</code> and show the results from{' '}
              <code>currentQuery().get('q')</code>. The page is not built again, so the input keeps the focus.
            </li>
          </ul>
          <p>
            A router inside part of the page, the loading state and apps without dommy:{' '}
            <a href={packageHref('router')}>@reely/router</a>.
          </p>
          <p>
            This site runs on it: its pages load as separate chunks, the home page aside, so the first visit loads about
            a fifth of the code it used to.
          </p>
        </>
      ),
    },
    advanced: {
      title: 'Advanced topics',
      lead: 'The questions that come up once the basics work, each answered with a live demo to try. First, conditional bindings: a binding depends on what its last run read, so the delivery cost below runs again for the courier fees or for the pickup fees, never for all four.',
      Details: ({
        flavours,
        starRating,
        salePrice,
        couponHint,
        playCounter,
        addressView,
        slideCaption,
      }: AdvancedExamples): Node => (
        <>
          <h2>Conditional bindings</h2>
          <p>
            Change Locker fee while Delivery is Courier: the line “The cost ran … time(s)” keeps its number, because the
            last run never read the locker fee. Switch Delivery to Pickup, which is one more run, then change Courier
            fee: now that one leaves the count alone. The same holds for a <code>computed</code> and an{' '}
            <code>effect</code>. Every answer on this page is also checked by the specs of @reely/dommy (
            <code>advanced.topics.spec.tsx</code>).
          </p>
          <h2 id='attributes-vs-properties'>DOM attributes vs. properties</h2>
          <p>
            Live state (<code>value</code>, <code>checked</code>, <code>selected</code>, <code>indeterminate</code>,{' '}
            <code>selectedIndex</code>, <code>muted</code>, <code>volume</code>, <code>currentTime</code>,{' '}
            <code>playbackRate</code>) is set as a property, so the form or the player shows it. So are the defaults a
            form reset returns to (<code>defaultValue</code>, <code>defaultChecked</code>) and a boolean (
            <code>autoplay</code>, <code>noValidate</code>). Everything else is an attribute, a read-only{' '}
            <code>list</code> included; a property that is no attribute, such as <code>innerHTML</code> or{' '}
            <code>tagName</code>, is no prop. A property that takes an object, such as <code>srcObject</code>, goes
            through <code>elementRef</code>. Start typing in Choose a flavour: the browser suggests the options of the
            datalist, which the <code>list</code> attribute names by its id.
          </p>
          {flavours}
          <h2 id='custom-elements'>Custom elements and events</h2>
          <p>
            Declare a custom element’s tag in the DOM’s <code>HTMLElementTagNameMap</code>, and JSX and{' '}
            <code>createElement</code> take it, typed as its class; declare its event in{' '}
            <code>HTMLElementEventMap</code> and bind it with <code>on:</code> before the exact name, since{' '}
            <code>onRatingChange</code> would listen to <code>ratingchange</code>. A string or a number prop is set as
            an attribute, so the element observes it. Press a star: the element sends <code>rating-change</code>, the
            signal takes its value, and the attribute and the number follow.
          </p>
          {starRating}
          <h2 id='signal-dom-node'>Why can’t a signal hold a DOM node?</h2>
          <p>
            A bound child is text. A node can stand in one place only, so one node bound in two places would leave the
            first one empty. A signal of nodes does not type-check as a child, and from JavaScript it renders as text
            and the dommy logger reports it. To switch nodes, use <code>Show</code> or <code>Keyed</code>: each place
            builds its own node. Press Start the sale: both prices turn to €32, and the write counter shows four nodes
            added or removed, two for each place. A getter that returns a list of nodes renders text too, and the logger
            reports it: render a list with <code>For</code>.
          </p>
          {salePrice}
          <h2 id='signal-granularity'>Signal granularity</h2>
          <p>
            A binding runs again when any signal it read changes. Prefer a signal per field that changes on its own;
            when the object stays one signal, read a field through a <code>computed</code>, which passes a change on
            only when its result differs.
          </p>
          <Code caption='granularity.ts' source={granularitySource} />
          <h2>The scope of DOM updates</h2>
          <p>
            Typing into a field does not rebuild the paragraph that shows it, and there is nothing to arrange for that:
            a function child renders text, and <code>Show</code> keeps its branch while the truthiness of{' '}
            <code>when</code> stays. Type a coupon code: the first letter swaps the hint for the plate, two nodes, and
            every letter after it is one text edit. Clear the field, and the hint comes back.
          </p>
          {couponHint}
          <h2>Advanced state derivation</h2>
          <p>
            One effect can write several signals from one source. The timed derivations come ready from{' '}
            <code>@reely/dommy-kit</code>: <code>persisted</code> keeps a signal in storage, <code>throttled</code>{' '}
            passes at most one change per interval, and <code>later</code> delays a write and is cancelled by the next
            change, which makes it a debounce of a signal; <code>debounced</code> is one for a function you call. A full
            quota does not break <code>persisted</code>: it keeps the value in memory, tries the storage again on the
            next write, and tells <code>onSaveError</code> that saving failed.
          </p>
          <Code caption='derivation.ts' source={derivationSource} />
          <h2 id='self-referencing'>Self-referencing in effects</h2>
          <p>
            The effect below counts with <code>plays.update</code>, which reads <code>plays</code> untracked, so the
            effect does not depend on it. Tick Playing: the count goes to 1, once. Press Reset: it goes to 0 and stays
            there. Untick and tick Playing again: the effect still runs for <code>playing</code>, which it reads, and
            counts 1. A run never hears what it writes itself, so an effect that reads and writes a signal settles
            instead of looping; a later write from outside is heard again, so an effect that clamps a signal clamps
            every write. Two effects that write what the other reads would run forever; after 100 waves of writes the
            flush throws a cycle error instead, and a <code>computed</code> that reads itself, directly or through
            others, throws one when it is read.
          </p>
          {playCounter}
          <h2 id='releasing-bindings'>Releasing bindings</h2>
          <p>
            Bindings are released by their owner, not collected as garbage when their nodes leave the document, so a
            view built across an <code>await</code> keeps them. A branch that goes releases the signal, the computed and
            the subscriptions made in it. Press Switch view a few times: Views built climbs, alive stays at 1.
          </p>
          {addressView}
          <p>
            The other side: a node built outside any owner, at module level or in an event handler and appended by hand,
            keeps its bindings as long as their signals live. Build views inside <code>mount</code> and switch nodes
            with the flow components.
          </p>
          <p>
            To find such a node,{' '}
            <code className='wraps'>{'defineDommyConfig({ useLogger: true, logger, warnUnowned: true })'}</code> warns
            of the first binding made outside any owner. A node made in an event handler goes under an owner with{' '}
            <code>mount(list, () =&gt; …)</code>, whose dispose takes it out and releases it; one that lives at module
            level goes under <code>withOwner(fn)</code>, whose dispose releases it.
          </p>
          <h2 id='lifecycle-hooks'>Lifecycle hooks</h2>
          <p>
            A component runs before its nodes are in the document. What must run once they are, such as focusing a field
            or reading the rendered text, goes in <code>later(0, fn)</code> from <code>@reely/dommy-kit</code>; it is
            cancelled if the view goes first. Press Next slide: <code>Keyed</code> builds a new caption, and the line
            under it shows the caption’s text as read from the document. The other end is <code>onCleanup</code>, run
            when the owner lets the view go; a node moved out of the document by other code is noticed only by a custom
            element’s <code>disconnectedCallback</code>.
          </p>
          {slideCaption}
          <h2 id='errors'>Errors</h2>
          <p>
            A view is built once, so what throws while it is built is thrown by <code>mount</code>, which appends
            nothing. Later, a binding or an effect runs inside the write that triggers it, so that write throws; the
            other effects still run, and the first error is rethrown after them. What threw stays subscribed and runs
            again on the next change.
          </p>
          <Code caption='errors.ts' source={errorsSource} />
          <p>
            There is no error boundary. A binding that threw leaves its text as it was; a branch of <code>Show</code>{' '}
            leaves its place empty until the truthiness of <code>when</code> changes, a branch of <code>Keyed</code>{' '}
            until the next value; a <code>For</code> whose new row threw keeps the list as it was. Only{' '}
            <code>Await</code> and <code>Router</code> take a <code>catch</code> view: for a rejected promise or a
            result view that throws, and for a page that fails to load or to render; what a page’s bindings throw later
            goes to the write. For React and Preact users: an effect that returns a function does not type-check, since
            that cleanup would never run; register it with <code>onCleanup</code>.
          </p>
          <h2 id='limitations'>Limitations and pitfalls</h2>
          <p>
            What dommy leaves out, and where code that looks right is not. Each item links to the place that explains
            it.
          </p>
          <h3>What dommy does not do</h3>
          <ul>
            <li>
              No server rendering or hydration: the library renders in the browser only. This site writes its pages into
              files at build time, and the app then renders them anew.{' '}
              <a href={`${sitePaths.dommy}#status`}>What dommy is, and what it is not yet</a>.
            </li>
            <li>
              No devtools and no component library yet, and at version 0.x a minor release may change the API.{' '}
              <a href={`${sitePaths.dommy}#status`}>What dommy is, and what it is not yet</a>.
            </li>
            <li>
              No error boundary: apart from the <code>catch</code> of <code>Await</code> and <code>Router</code>, an
              error is thrown to the write that caused it.{' '}
              <DocLink slug='advanced' at='errors'>
                Errors
              </DocLink>
              .
            </li>
            <li>
              No context and no store: import a signal from a module or pass a prop, with a signal for each field that
              changes on its own.{' '}
              <DocLink slug='advanced' at='signal-granularity'>
                Signal granularity
              </DocLink>
              .
            </li>
            <li>
              No portal: <code>onCleanup(mount(layer, view))</code> renders a view into another parent and takes it down
              with the component. <DocLink slug='lifecycle'>Mount and cleanup</DocLink>.
            </li>
            <li>
              It needs TypeScript 5.4 or newer and a browser with <code>AbortSignal.any</code>: Chrome and Edge 116,
              Firefox 124, Safari 17.4 or newer.{' '}
              <DocLink slug='getting-started' at='set-up-jsx'>
                Set up JSX
              </DocLink>
              .
            </li>
          </ul>
          <h3>Values and elements</h3>
          <ul>
            <li>
              A component runs once, so <code>{'{count.value}'}</code> and a template string are read once. Pass the
              signal or a function to keep them bound. <DocLink slug='bindings'>Bindings</DocLink>.
            </li>
            <li>
              <code>todos.value.push(todo)</code> tells nobody, and writing the same array back changes nothing: write a
              new one. <DocLink slug='signals'>Signals</DocLink>.
            </li>
            <li>
              Effects and bindings run after every write. <code>batch</code> joins only the writes made before its
              function returns, not those after an <code>await</code>. <DocLink slug='batch'>Batch</DocLink>.
            </li>
            <li>
              A signal cannot hold a DOM node: a bound child is text.{' '}
              <DocLink slug='advanced' at='signal-dom-node'>
                Why can’t a signal hold a DOM node?
              </DocLink>
              .
            </li>
            <li>
              A JSX expression is typed as <code>Node</code>, so it cannot be assigned to an{' '}
              <code>HTMLInputElement</code>: take the element from its factory or <code>elementRef</code>.{' '}
              <DocLink slug='elements' at='factories-or-jsx'>
                Factories or JSX
              </DocLink>
              .
            </li>
            <li>
              Props carry DOM names: <code>class</code> and <code>for</code> are type errors, <code>className</code> and{' '}
              <code>htmlFor</code> are not. <code>onChange</code> is the DOM’s <code>change</code> event; for every
              keystroke use <code>onInput</code>.{' '}
              <DocLink slug='elements' at='dom-names'>
                Props are DOM names
              </DocLink>
              .
            </li>
            <li>
              Live state is set as a property and most other props as attributes; <code>innerHTML</code> is no prop, and
              an object such as <code>srcObject</code> goes through <code>elementRef</code>.{' '}
              <DocLink slug='advanced' at='attributes-vs-properties'>
                DOM attributes vs. properties
              </DocLink>
              .
            </li>
            <li>
              A custom event needs <code>on:</code> before its exact name: <code>onRatingChange</code> listens to{' '}
              <code>ratingchange</code>, not <code>rating-change</code>.{' '}
              <DocLink slug='advanced' at='custom-elements'>
                Custom elements and events
              </DocLink>
              .
            </li>
            <li>
              URLs are written as given, so a user’s <code>javascript:</code> link runs: check the protocol.{' '}
              <DocLink slug='elements' at='text-stays-text'>
                Text stays text
              </DocLink>
              .
            </li>
          </ul>
          <h3>Branches, lists and lifetime</h3>
          <ul>
            <li>
              <code>For</code> takes a signal or a getter; an array read from one is a type error. Keys must differ: a
              second item with the same key gets no row.{' '}
              <DocLink slug='lists' at='keys-and-items'>
                Keys and items
              </DocLink>
              .
            </li>
            <li>
              A row is built once per key: what it computed from the item while it was built stays when a new object
              arrives under that key.{' '}
              <DocLink slug='lists' at='new-object-same-key'>
                A new object under the same key
              </DocLink>
              .
            </li>
            <li>
              <code>Show</code> switches only when the truthiness of <code>when</code> changes. For new state with every
              new value, use <code>Keyed</code>.{' '}
              <DocLink slug='conditions' at='new-branch'>
                A new branch for a new value
              </DocLink>
              .
            </li>
            <li>
              A plain child of <code>Show</code> is built even while it is hidden, and its bindings keep running. If it
              needs the value of <code>when</code>, pass a function.{' '}
              <DocLink slug='conditions' at='plain-child-or-function'>
                A plain child or a function
              </DocLink>
              .
            </li>
            <li>
              Only the latest promise of <code>Await</code> renders, but the request it replaced still runs: abort it in
              an <code>onCleanup</code> inside the getter.{' '}
              <DocLink slug='async' at='latest-promise'>
                Only the latest promise
              </DocLink>
              .
            </li>
            <li>
              An <code>Await</code> getter tracks only what it reads before its first <code>await</code>.{' '}
              <DocLink slug='async' at='resource-getter'>
                A resource from a getter
              </DocLink>
              .
            </li>
            <li>
              A reload shows the fallback again; <code>{'reload="keep"'}</code> keeps the old view up. Either way the
              next result is built anew, without what was typed into the old one. <DocLink slug='async'>Async</DocLink>.
            </li>
            <li>
              An effect is not run again by its own write, unlike a write from outside.{' '}
              <DocLink slug='advanced' at='self-referencing'>
                Self-referencing in effects
              </DocLink>
              .
            </li>
            <li>
              A binding or an effect made outside any owner is never released by one, and <code>onCleanup</code> there
              never runs. <code>warnUnowned</code> warns of bindings only.{' '}
              <DocLink slug='advanced' at='releasing-bindings'>
                Releasing bindings
              </DocLink>
              .
            </li>
            <li>
              There is no mount hook: a component runs before its nodes are in the document.{' '}
              <DocLink slug='advanced' at='lifecycle-hooks'>
                Lifecycle hooks
              </DocLink>
              .
            </li>
            <li>
              The router takes over only a plain click on a link of the same origin, with no <code>target</code>,{' '}
              <code>download</code> or <code>{'rel="external"'}</code>.{' '}
              <DocLink slug='routing' at='the-router'>
                The router
              </DocLink>
              .
            </li>
            <li>
              The router has no base path option: an app served under a folder writes the folder into its patterns.{' '}
              <DocLink slug='routing' at='patterns'>
                Patterns and params
              </DocLink>
              .
            </li>
          </ul>
        </>
      ),
    },
    testing: {
      title: 'Testing a view',
      lead: 'A test needs no browser and no helper library: mount the view on an element, write a signal, read the DOM. Bindings run synchronously, so there is nothing to await. Press Add a ticket: two text edits, the writes the test below counts.',
      Details: (): Node => (
        <>
          <h2>Set up Vitest</h2>
          <Code caption='Terminal' source={plain('npm i -D vitest jsdom')} />
          <Code caption='vitest.config.js' source={plain("export default {\n  test: { environment: 'jsdom' },\n};")} />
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
  } satisfies Record<Exclude<DocSlug, 'advanced' | 'first-app' | 'lists'>, TopicText> & {
    advanced: ExamplesText<AdvancedExamples>;
    'first-app': ExamplesText<FirstAppExamples>;
    lists: ExamplesText<ListsExamples>;
  },
};

/** The words of the docs: the rail, the pages around the demos, and every topic. */
export type DocsText = typeof en;

export const docsText = localized(en, () => import('./docs.text.ru').then((module) => module.ru));
