import { localized } from '../../../i18n/localized';

interface Topic {
  title: string;
  claim: string;
  more: string;
}

const en = {
  contents: {
    label: 'On this page',
    back: 'Back to contents',
    start: 'Start here',
    click: 'Click to page',
    rules: 'Patterns',
    address: 'Query and #',
    moves: 'Links and guards',
    loading: 'Loading and errors',
    layouts: 'Layouts',
    server: 'Server',
    deploy: 'Deploy',
    tests: 'Tests',
    demos: 'Live demos',
    api: 'API',
  },
  start: {
    dommy: 'The same app with dommy’s `<Router>`, which takes each page down when the next is shown.',
    version: 'Needs TypeScript 5.4 or newer.',
    entry:
      '`@reely/dommy` brings the router, as `@reely/dommy/router`: `Router`, `defineRoutes`, `href`, `navigate`, `currentPath`, `currentQuery`, `pageLoading`, `memoryHistory`, `followLinks` and their types.',
    options: 'With dommy, `keep` and `catch` go to `<Router>`.',
    vanilla:
      'It has no `startRouter`: the listings below that call it are for an app without dommy, on `@reely/router`, with `effect` from `@reely/signals`.',
    docs: 'Routing in dommy’s docs',
  },
  click: {
    title: 'From a click to a page',
    claim:
      'Links stay plain `<a href>`: you write no click handlers. Back, forward and reload work as on any multi-page site, once the server answers every path with `index.html`; back and forward also restore where the reader had scrolled. A prerendered page is read before the router starts: `readerMoved` tells it that the reader has scrolled by then, and they are left there.',
    more: 'README: scroll and focus',
  } satisfies Topic,
  rules: {
    title: 'Patterns and typed params',
    claim:
      'A route is a pattern and the function that answers it. The params come typed from the pattern, so a wrong name does not compile.',
    more: 'README: how an address is matched',
  } satisfies Topic,
  table: {
    caption: 'The rules on one screen',
    pattern: 'Pattern',
    matches: 'What it matches',
    rows: {
      exact: 'exactly this path; a trailing slash makes no difference',
      one: 'one segment, as `id`',
      rest: 'the rest of the path, slashes and all, as `path`',
      all: 'any path left: your “not found” page, so put it last',
    },
    order: 'Routes are tried from top to bottom; the first that answers wins.',
    pass: 'A route that returns `undefined` lets the next pattern try.',
    decoded: 'Params arrive decoded. An encoded slash stays encoded: `/users/a%2Fb` gives `id` `a%2Fb`.',
    untrusted: 'A param is what a stranger typed: check it before it names a file or goes into a query.',
  },
  tryIt: {
    title: 'Try an address',
    label: 'Address',
    ready: 'Ready ones',
    answered: 'answers',
    passed: 'returned `undefined`, next',
    mismatch: 'does not match',
    unreached: 'not tried',
    result: 'Params:',
    nothing: 'No route answers: `fail` gets the error.',
  },
  address: {
    title: 'What the rest of an address does',
    claim:
      'The path picks the page. The query is the route’s second argument. A param named in `keep` is a setting of the app: routes never see it, links carry it along, and changing it does not rebuild the page. That is how you search as you type.',
    more: 'README: search as you type',
    note: 'A kept param travels to other pages too, and a link with `?q=` empties it.',
    anchor:
      'The router scrolls to `#place` only if the page it shows already has it. For an anchor inside loaded data, load the data in the route, an `async` one, not after the page is shown.',
  },
  moves: {
    title: 'Links, redirects and guards',
    claim:
      '`href` fills a pattern in, typed and encoded; `navigate` moves from code. A guard is a route that sends the reader elsewhere and returns `undefined`. It is a convenience for the reader, not protection: the server must still check.',
    more: 'README: links and moves',
  } satisfies Topic,
  loading: {
    title: 'Loading and errors',
    claim:
      'A route may answer with a promise, so a page behind `import()` is downloaded when first opened. Meanwhile the old page stays and `pageLoading()` is true; a newer click drops the one still loading.',
    more: 'README: the path shown, and loading',
  } satisfies Topic,
  errors: {
    title: 'Not found and failures: `fail` or `catch`',
    claim:
      'The same thing under two names: `fail` in `startRouter`, `catch` on dommy’s `<Router>`. It gets whatever went wrong: a route that throws or fails to load, a page that throws while shown, an address no route answers. Give unknown paths their own `/*rest` route, and only real failures are left for it. A second click on the link tries again.',
  },
  layouts: {
    title: 'A header that stays, screens inside screens',
    claim:
      'There are no nested routes and no outlet component. What stays on screen goes outside the router: around `<Router>`, or beside the element `show` fills. A layout for a few screens is a function their routes call; it is built again on each move, so keep its state in a signal outside.',
    more: 'README: layouts',
  } satisfies Topic,
  server: {
    title: 'The same paths on a server',
    claim:
      '`defineRoutes` and `href` need no browser, so Node matches requests with the same patterns. Pages are not rendered on the server: it only matches paths and picks a status. It is a matcher, not a web framework: a route gets params and query, no method or request.',
    more: 'README: on a server',
    api: '`/api/*rest` stands above `/*rest`, or a mistyped API path gets the app’s page with status 200.',
    methods:
      'No method routing or middleware: answer with a function that takes the request, and check `request.method` there.',
    throws: 'A route that throws rejects the promise: catch it, or the unhandled rejection stops Node.',
    browser: '`navigate` and `currentPath()` need a browser; `startRouter` runs in Node too, on a `memoryHistory`.',
    skipLib: 'Without `lib: ["dom"]` set `skipLibCheck: true`: the types name `Node`.',
  },
  deploy: {
    title: 'Deploy: every path answers with index.html',
    claim:
      'Without this rule a reload on `/messages/7` is the server’s own 404. There is no base option: an app under a sub-path writes it into its patterns (`/admin/users`) and into the bundler (Vite `base`), and the server falls back to `/admin/index.html`. There is no hash mode either.',
    more: 'README: deploying',
    any: 'Any server: for a path that is no file, send `index.html` with status 200.',
  },
  tests: {
    title: 'Testing without a browser',
    claim:
      'Call the routes like a function. For moves, start the router on a `memoryHistory` and use its `navigate`: the browser’s `navigate` needs a real one.',
    more: 'README: testing',
  } satisfies Topic,
  demos: {
    title: 'Live demos',
    claim:
      'Four small apps: open one to run it from the module beside it. The first two use no dommy. Their address bars are their own: the history lives in memory, so the site’s address stays put.',
    newTab:
      'These links name addresses in the demo’s memory, not pages of this site: opened in a new tab, they find nothing here.',
    // one line for each demo while it is closed
    shows: {
      router: 'Folders and letters at typed addresses, without dommy.',
      routerGuard: 'Sign-in first, then on to the page asked for, without dommy.',
      routerHelp: 'Pages inside a widget, with a history of its own.',
      routerKeep: 'A currency in the query that survives every move.',
    },
  },
};

export type RouterText = typeof en;

export const routerText = localized(en, () => import('./router.text.ru').then((module) => module.ru));
