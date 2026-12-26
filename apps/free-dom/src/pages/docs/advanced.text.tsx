import { packageHref, sitePaths } from '../../site/site.paths';
import { Contents } from './advanced.contents';
import { Code, DocLink } from './docs.live';
import {
  batchSource,
  cycleSource,
  errorsSource,
  granularitySource,
  nodesSource,
  ownerSource,
  persistedSource,
  searchSource,
  selfWriteSource,
  untrackedSource,
  widgetSource,
} from './docs.snippets';

import type { AdvancedExamples } from './advanced.examples';
import type { AdvancedId } from './advanced.outline';
import type { ExamplesText } from './docs.text';

const titles: Readonly<Record<AdvancedId, string>> = {
  'how-it-runs': 'How it runs',
  'effects-and-batch': 'A write runs effects at once',
  tracking: 'Only what was read is tracked',
  'signal-granularity': 'One signal per thing that changes',
  order: 'The order of effects',
  'self-referencing': 'An effect that writes what it reads',
  errors: 'Errors',
  cycles: 'Cycles',
  owner: 'Owners and memory',
  'what-an-owner-releases': 'What an owner releases',
  'releasing-bindings': 'A node built by hand stays subscribed',
  untracked: 'Read without subscribing',
  'signal-dom-node': 'Keep data in signals, not DOM nodes',
  limitations: 'Limitations and pitfalls',
  'not-there': 'What dommy does not do',
  values: 'Values and elements',
  lifetime: 'Branches, lists and lifetime',
  recipes: 'Recipes',
  'lifecycle-hooks': 'Focus a field once it is on screen',
  'host-page': 'A widget inside another page',
  'game-loop': 'A game loop on canvas',
  saving: 'Keep state across reloads',
  search: 'Search as you type',
  'custom-elements': 'Use a custom element',
  accessible: 'Accessible by default',
};

export const advancedText: ExamplesText<AdvancedExamples> = {
  title: 'Advanced topics',
  lead: 'When effects run, what releases memory, where code that looks right is not, and recipes for common jobs: a widget inside another page, a game loop, saving, search as you type.',
  Details: ({ hud, leak, pauseMenu, canvasRace, starRating, crewList }: AdvancedExamples): Node => (
    <>
      <Contents label='On this page' titles={titles} />

      <h2 id='how-it-runs'>{titles['how-it-runs']}</h2>
      <p>This section says when your code runs again, in what order, and what happens when it throws.</p>

      <h3 id='effects-and-batch'>{titles['effects-and-batch']}</h3>
      <p>
        An effect runs during the write that changes something it read, so outside an effect or a <code>batch</code> the
        next line already sees the result. Bindings work the same way: the DOM is up to date when the write returns.{' '}
        <code>batch</code> holds the effects back until all its writes are made, then runs each once, with the final
        values. It covers only the writes made before its function returns, not those after an <code>await</code>. More
        in <DocLink slug='batch'>Batch</DocLink>.
      </p>
      <Code caption='cart.ts' source={batchSource} />

      <h3 id='tracking'>{titles.tracking}</h3>
      <p>
        A <code>computed</code>, an <code>effect</code> and a bound function note which signals they read on their last
        run, and only those can run them again. A signal behind a branch that was not taken is not one of them.
      </p>
      <p>
        Try it: the screen shows health. Press Shoot: the ammo changes, but “Recalculated” does not move. Switch the
        view, and now Shoot counts.
      </p>
      {hud}

      <h3 id='signal-granularity'>{titles['signal-granularity']}</h3>
      <p>
        A new value reruns everything that read the signal. So give each thing that changes on its own a signal of its
        own, and when an object stays in one signal, read a field through a <code>computed</code>: it passes a change on
        only when its result differs.
      </p>
      <Code caption='tasks.ts' source={granularitySource} />

      <h3 id='order'>{titles.order}</h3>
      <ul>
        <li>
          Effects run in the order they subscribed to what was written. In most code that is the order you created them.
        </li>
        <li>
          After a <code>batch</code>, they run in the order of its writes.
        </li>
        <li>
          What an effect writes runs other effects after it has finished, never in the middle of it. One that is already
          waiting runs once, with the latest values.
        </li>
      </ul>

      <h3 id='self-referencing'>{titles['self-referencing']}</h3>
      <p>
        An effect is not run again by its own writes, so reading and writing one signal does not loop. Writes from
        outside still run it, which is what a clamp needs. The clamp acts after the write: an effect that subscribed
        earlier, or a read inside the same <code>batch</code>, still sees 130. If nobody may see it, clamp where you
        write.
      </p>
      <Code caption='health.ts' source={selfWriteSource} />
      <p>
        It is one step per outside write, not a loop to a final value: <code>if (x.value {'<'} 10) x.value++</code>{' '}
        stops at 1. The same holds through a <code>computed</code>: an effect that reads one and writes the signal
        behind it keeps the old value until the next outside write. If a value only follows from others, derive it with{' '}
        <code>computed</code> instead of writing it.
      </p>

      <h3 id='errors'>{titles.errors}</h3>
      <p>
        A view is built once. If building it throws, <code>mount</code> throws and appends nothing. Later, a binding or
        an effect runs inside the write that triggers it, so that write throws.
      </p>
      <ul>
        <li>The other effects of the write still run. The value stays written: a write is not undone.</li>
        <li>
          The first error is thrown by the write. Each later one is reported as uncaught (<code>reportError</code>), so
          none is lost.
        </li>
        <li>
          The effect stays subscribed to what it had read before it threw, and runs again on the next change. An effect
          that throws on its first run is removed.
        </li>
        <li>
          On screen, a binding keeps its old text. A <code>Show</code> branch leaves its place empty until{' '}
          <code>when</code> flips between truthy and falsy, a <code>Keyed</code> branch until the next value. A{' '}
          <code>For</code> whose new row threw keeps the old list.
        </li>
        <li>
          There is no error boundary. Only <code>Await</code> and <code>Router</code> take a <code>catch</code> view,
          for a rejected promise or a page that fails to load or render.
        </li>
        <li>
          An effect that returns a function does not type-check, since that cleanup would never run. Register it with{' '}
          <code>onCleanup</code>.
        </li>
      </ul>
      <Code caption='speed.ts' source={errorsSource} />

      <h3 id='cycles'>{titles.cycles}</h3>
      <p>
        Two effects that write what the other reads would run forever. After 100 rounds the write that started them
        throws <code>a cycle of effects</code>. Nothing is rolled back: signals keep the last values, runs still waiting
        are dropped, and the effects stay subscribed, so the next write starts it again. Fix the cycle instead of
        catching it: keep one signal as the source and derive the rest with <code>computed</code>. A{' '}
        <code>computed</code> that reads itself throws <code>a cycle of computeds</code>.
      </p>
      <Code caption='score.ts' source={cycleSource} />

      <h2 id='owner'>{titles.owner}</h2>
      <p>This section says what stops listening, and when, so that a view that is gone costs nothing.</p>

      <h3 id='what-an-owner-releases'>{titles['what-an-owner-releases']}</h3>
      <p>
        An owner is the list of things to undo: the effects and bindings made while it was current, and the{' '}
        <code>onCleanup</code> callbacks. Every <code>mount</code>, every branch of <code>Show</code>,{' '}
        <code>Keyed</code>, <code>For</code> and <code>Await</code>, and every run of an effect has one. Disposing it
        undoes the list. Signals need no release: once nothing refers to one, it is collected like any object. More in{' '}
        <DocLink slug='lifecycle'>Mount and cleanup</DocLink>.
      </p>
      <Code caption='scoreboard.tsx' source={ownerSource} />

      <h3 id='releasing-bindings'>{titles['releasing-bindings']}</h3>
      <p>
        Taking a node off the page does not unsubscribe it: only its owner does. A node you build in a click handler and
        append yourself has no owner, so it keeps updating for as long as the signal lives.
      </p>
      <p>
        Try it: press Toggle with Show twice, and the count is back to 0. Then press Toggle by hand several times: it
        grows with every node you add by hand, removed or not.
      </p>
      {leak}
      <p>
        The fix is to let an owner build the node. Switch nodes with <code>Show</code>, <code>Keyed</code> or{' '}
        <code>For</code>; for a one-off view call <code>mount(list, () =&gt; …)</code> and keep its dispose; a node that
        lives at module level goes inside <code>withOwner(fn)</code>. To find leaks,{' '}
        <code className='wraps'>{'defineDommyConfig({ useLogger: true, logger, warnUnowned: true })'}</code> warns of
        the first binding made outside any owner.
      </p>

      <h3 id='untracked'>{titles.untracked}</h3>
      <p>
        Reading a signal inside an effect subscribes to it. When you need a value now but should not run again for it,
        read it with <code>untracked</code> or <code>peek()</code>.
      </p>
      <Code caption='laps.ts' source={untrackedSource} />

      <h3 id='signal-dom-node'>{titles['signal-dom-node']}</h3>
      <p>
        A node can be in one place only, and a bound child is text. So a signal of nodes does not type-check as a child
        (from plain JavaScript it shows as text, and the logger warns). The same goes for a function that returns a list
        of nodes: use <code>For</code>. Keep data in the signal and let the flow components build the nodes.
      </p>
      <Code caption='price.tsx' source={nodesSource} />
      <p>
        For a whole game built on these rules, with timers that stop with the view, read{' '}
        <a href={sitePaths.memory}>the Memory game, explained</a>.
      </p>

      <h2 id='limitations'>{titles.limitations}</h2>
      <p>What dommy leaves out, and code that looks right but is not: what you see, why, and what to do.</p>

      <h3 id='not-there'>{titles['not-there']}</h3>
      <ul>
        <li>
          <strong>The page is empty until the script runs.</strong> There is no server rendering or hydration.{' '}
          <a href={`${sitePaths.dommy}#status`}>What dommy is, and what it is not yet</a>.
        </li>
        <li>
          <strong>No devtools and no component library yet,</strong> and at version 0.x a minor release may change the
          API, so pin the version. <a href={`${sitePaths.dommy}#status`}>What dommy is, and what it is not yet</a>.
        </li>
        <li>
          <strong>One throwing binding throws from your write.</strong> There is no error boundary: apart from{' '}
          <code>catch</code> on <code>Await</code> and <code>Router</code>, handle it where you write.{' '}
          <DocLink slug='advanced' at='errors'>
            {titles.errors}
          </DocLink>
          .
        </li>
        <li>
          <strong>No context and no store.</strong> Import a signal from a module or pass it as a prop, one per thing
          that changes.{' '}
          <DocLink slug='advanced' at='signal-granularity'>
            {titles['signal-granularity']}
          </DocLink>
          .
        </li>
        <li>
          <strong>No portal component.</strong> To render into another parent, write{' '}
          <code>onCleanup(mount(layer, view))</code> in the component; it goes with it.{' '}
          <DocLink slug='lifecycle'>Mount and cleanup</DocLink>.
        </li>
        <li>
          <strong>It needs a recent compiler and browser.</strong> To type-check, TypeScript 5.4 or newer; to run,{' '}
          <code>AbortSignal.any</code>: Chrome and Edge 116, Firefox 124, Safari 17.4 or newer.{' '}
          <DocLink slug='getting-started' at='set-up-jsx'>
            Set up JSX
          </DocLink>
          .
        </li>
      </ul>

      <h3 id='values'>{titles.values}</h3>
      <ul>
        <li>
          <strong>The text never updates.</strong> A component runs once, so <code>{'{count.value}'}</code> and a
          template string are read once. Pass the signal or a function. <DocLink slug='bindings'>Bindings</DocLink>.
        </li>
        <li>
          <strong>Pushing into a list changes nothing on screen.</strong> <code>todos.value.push(todo)</code> tells
          nobody, and writing the same array back is no change. Write a new array.{' '}
          <DocLink slug='signals'>Signals</DocLink>.
        </li>
        <li>
          <strong>An effect runs several times for one action.</strong> Each write runs it. Wrap the writes in{' '}
          <code>batch</code>; writes after an <code>await</code> need a batch of their own.{' '}
          <DocLink slug='batch'>Batch</DocLink>.
        </li>
        <li>
          <strong>A cleared number field jumps to 0.</strong> <code>Number('')</code> is 0, and the binding writes it
          back. Keep the typed text in the signal and derive the number with <code>computed</code>.{' '}
          <DocLink slug='bindings'>Bindings</DocLink>.
        </li>
        <li>
          <strong>A node in a signal shows up as text,</strong> or not at all. A bound child is text. Store data and use{' '}
          <code>Show</code>.{' '}
          <DocLink slug='advanced' at='signal-dom-node'>
            {titles['signal-dom-node']}
          </DocLink>
          .
        </li>
        <li>
          <strong>A JSX element will not fit a typed variable.</strong> Every JSX expression is a <code>Node</code>.
          Take an <code>HTMLInputElement</code> from its tag function or <code>elementRef</code>.{' '}
          <DocLink slug='elements' at='factories-or-jsx'>
            Factories or JSX
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>class</code> or <code>for</code> is a type error.
          </strong>{' '}
          Props carry DOM names: <code>className</code>, <code>htmlFor</code>. <code>onChange</code> is the DOM’s{' '}
          <code>change</code> event; for every keystroke use <code>onInput</code>.{' '}
          <DocLink slug='elements' at='dom-names'>
            Props are DOM names
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>innerHTML</code> or <code>srcObject</code> is not accepted as a prop.
          </strong>{' '}
          Props are attributes and live state only. Set such things through <code>elementRef</code>.{' '}
          <DocLink slug='elements' at='attributes-vs-properties'>
            Attributes and properties
          </DocLink>
          .
        </li>
        <li>
          <strong>A custom event handler never runs.</strong> <code>onRatingChange</code> listens to{' '}
          <code>ratingchange</code>. Write <code>on:rating-change</code>.{' '}
          <DocLink slug='advanced' at='custom-elements'>
            {titles['custom-elements']}
          </DocLink>
          .
        </li>
        <li>
          <strong>A user’s link runs a script.</strong> URLs are written as given, <code>javascript:</code> included.
          Check the protocol first.{' '}
          <DocLink slug='elements' at='text-stays-text'>
            Text stays text
          </DocLink>
          .
        </li>
      </ul>

      <h3 id='lifetime'>{titles.lifetime}</h3>
      <ul>
        <li>
          <strong>
            <code>For</code> rejects your array.
          </strong>{' '}
          It takes a signal or a getter, so that it can follow changes; in plain JavaScript an array renders once, with
          a warning. Keys must differ too: a second item with the same key gets no row.{' '}
          <DocLink slug='lists' at='keys-and-items'>
            Keys and items
          </DocLink>
          .
        </li>
        <li>
          <strong>A row shows old data after an update.</strong> A row is built once per key, and what it computed while
          built stays. Read through the getter it receives.{' '}
          <DocLink slug='lists' at='new-object-same-key'>
            A new object under the same key
          </DocLink>
          .
        </li>
        <li>
          <strong>
            A <code>Show</code> branch keeps its old state.
          </strong>{' '}
          It switches only when <code>when</code> flips between truthy and falsy. For new state on every new value, use{' '}
          <code>Keyed</code>.{' '}
          <DocLink slug='conditions' at='new-branch'>
            A new branch for a new value
          </DocLink>
          .
        </li>
        <li>
          <strong>Hidden content still does work.</strong> A plain child of <code>Show</code> is built even while
          hidden. Pass a function to build it only when shown.{' '}
          <DocLink slug='conditions' at='plain-child-or-function'>
            A plain child or a function
          </DocLink>
          .
        </li>
        <li>
          <strong>An old request keeps running.</strong> Only the latest promise of <code>Await</code> renders, but the
          replaced one is not cancelled. Abort it in an <code>onCleanup</code> inside the getter.{' '}
          <DocLink slug='async' at='latest-promise'>
            Only the latest promise
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>Await</code> does not reload when a signal changes.
          </strong>{' '}
          Its getter tracks only what it reads before its first <code>await</code>. Read the signal first.{' '}
          <DocLink slug='async' at='resource-getter'>
            A resource from a getter
          </DocLink>
          .
        </li>
        <li>
          <strong>Typed text disappears on reload.</strong> A reload builds the next result anew, and{' '}
          <code>{'reload="keep"'}</code> only keeps the old view up while it loads. Keep what was typed in a signal
          outside. <DocLink slug='async'>Async</DocLink>.
        </li>
        <li>
          <strong>An effect stops short of its target.</strong> Its own writes do not run it again; writes from
          elsewhere do.{' '}
          <DocLink slug='advanced' at='self-referencing'>
            {titles['self-referencing']}
          </DocLink>
          .
        </li>
        <li>
          <strong>
            An error says <code>a cycle of effects</code>.
          </strong>{' '}
          Two effects feed each other. Derive one value with <code>computed</code>.{' '}
          <DocLink slug='advanced' at='cycles'>
            {titles.cycles}
          </DocLink>
          .
        </li>
        <li>
          <strong>Removed nodes keep updating.</strong> A binding or an effect made outside any owner is never released,
          and <code>onCleanup</code> there never runs. <code>warnUnowned</code> warns of bindings only.{' '}
          <DocLink slug='advanced' at='releasing-bindings'>
            {titles['releasing-bindings']}
          </DocLink>
          .
        </li>
        <li>
          <strong>
            A widget cleared with <code>innerHTML = ''</code> stays subscribed.
          </strong>{' '}
          Only dispose releases it.{' '}
          <DocLink slug='advanced' at='host-page'>
            {titles['host-page']}
          </DocLink>
          .
        </li>
        <li>
          <strong>
            <code>focus()</code> in a component does nothing.
          </strong>{' '}
          There is no mount hook, and the component runs before its nodes are in the document.{' '}
          <DocLink slug='advanced' at='lifecycle-hooks'>
            {titles['lifecycle-hooks']}
          </DocLink>
          .
        </li>
        <li>
          <strong>A link reloads the whole page.</strong> The router takes over only a plain click on a same-origin link
          with no <code>target</code>, <code>download</code> or <code>{'rel="external"'}</code>.{' '}
          <DocLink slug='routing' at='the-router'>
            The router
          </DocLink>
          .
        </li>
        <li>
          <strong>Routes do not match under a folder.</strong> There is no base path option: write the folder into the
          patterns.{' '}
          <DocLink slug='routing' at='patterns'>
            Patterns and params
          </DocLink>
          .
        </li>
      </ul>

      <h2 id='recipes'>{titles.recipes}</h2>
      <p>Short answers to jobs that come up in real apps, to copy and adapt.</p>

      <h3 id='lifecycle-hooks'>{titles['lifecycle-hooks']}</h3>
      <p>
        A component runs before its nodes are in the document. <code>later(0, fn)</code> from{' '}
        <code>@reely/dommy-kit</code> runs <code>fn</code> right after they are, and is cancelled if the view goes
        first. Use it to focus a field or to measure a node. The other end is <code>onCleanup</code>.
      </p>
      <p>Try it: press Pause. Resume already has the focus, so Enter resumes.</p>
      {pauseMenu}

      <h3 id='host-page'>{titles['host-page']}</h3>
      <p>
        To put a view into a page you do not control, wrap it in a custom element. The browser tells the element when
        the page removes it, even by <code>innerHTML = ''</code>, and it disposes. The shadow root keeps the page’s
        selectors out and your <code>{'<style>'}</code> in. Inherited styles such as the font and color still come
        through; <code>:host {'{ all: initial }'}</code> resets them. Without a custom element, keep the function{' '}
        <code>mount</code> returns and call it before clearing the container. In the listing every instance shows the
        same signal; give each its own data through attributes. Moving the element disposes the view and builds it
        again, so keep state that must survive outside the view.
      </p>
      <Code caption='visitor.count.tsx' source={widgetSource} />

      <h3 id='game-loop'>{titles['game-loop']}</h3>
      <p>
        Keep the game state in signals, draw it in an effect, move it in <code>requestAnimationFrame</code> and cancel
        the frame in <code>onCleanup</code>. For a canvas that stays sharp on any screen, take <code>canvasFit</code>{' '}
        from <a href={packageHref('dommy-kit')}>@reely/dommy-kit</a>.
      </p>
      <p>
        Try it: press Start and wait for a lap. The canvas redraws every frame, but the page is written only when the
        lap number changes. Stop removes the track, and the loop with it.
      </p>
      {canvasRace}

      <h3 id='saving'>{titles.saving}</h3>
      <p>
        <code>persisted</code> from <code>@reely/dommy-kit</code> is a signal kept in <code>localStorage</code>. If the
        storage is full or blocked, the value stays in memory and <code>onSaveError</code> hears it. JSON does not bring
        signals back: store plain values, such as <code>done: true</code>, and create the signals again when you load.
        To do the same by hand, follow{' '}
        <DocLink slug='first-app' at='saving'>
          the todo app
        </DocLink>
        .
      </p>
      <Code caption='cart.ts' source={persistedSource} />

      <h3 id='search'>{titles.search}</h3>
      <p>
        Wait until the typing stops, then load, and abort the request that a newer one replaced. <code>later</code> in
        an effect is a debounce of a signal. To keep the words in the address:{' '}
        <DocLink slug='routing' at='url-search'>
          Routing
        </DocLink>
        .
      </p>
      <Code caption='search.tsx' source={searchSource} />

      <h3 id='custom-elements'>{titles['custom-elements']}</h3>
      <p>
        Declare the tag in <code>HTMLElementTagNameMap</code> and its event in <code>HTMLElementEventMap</code>, and JSX
        types both. A string or number prop becomes an attribute, so the element observes it. A custom event needs{' '}
        <code>on:</code> and its exact name.
      </p>
      <p>
        Try it: press a star. The element sends <code>rating-change</code>, the signal takes the number, and the
        attribute and the number follow. The five added nodes in the counter are the stars, which the element inserts
        itself.
      </p>
      {starRating}

      <h3 id='accessible'>{titles.accessible}</h3>
      <p>
        Name every field: wrap it, and nothing else that takes a label, in a <code>{'<label>'}</code>, or give it{' '}
        <code>{'aria={{ ariaLabel }}'}</code> where no text shows. A placeholder is not a name.
      </p>
      <p>
        Announce what <code>Await</code> brings: keep an element with <code>role='status'</code> around it, on the page
        before the answer, and give the message of its <code>catch</code> <code>role='alert'</code>, as the forecast of{' '}
        <DocLink slug='async'>Async loading</DocLink> does.
      </p>
      <p>
        Keep the focus when a row of <code>For</code> goes: the button pressed leaves with it. Take its neighbour before
        the list is written, and focus it after: the write has updated the page by then.
      </p>
      <p>
        Try it: Tab to a Remove button and press Enter. The focus stays in the list, and the line below says who left.
      </p>
      {crewList}
    </>
  ),
};
