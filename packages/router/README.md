# @reely/router

[Live docs](https://reely-free-dom.netlify.app/router)

A small typed router for any web app, without a framework. Route params are typed from the path pattern, pages can load on demand, links and the back button work without reloading the document, and each page opens scrolled and focused where the reader expects it. You decide what a page is and how it gets on screen. It is built on [`@reely/signals`](https://www.npmjs.com/package/@reely/signals), so the path shown and the loading state can be followed like signals. It is tree-shakeable: `href` alone ships 0.2 kB.

```sh
npm i @reely/router
```

Its types need TypeScript 5.4 or newer. They name DOM types (`Node`), so a project without `lib: ["dom"]`, such as a server's, needs `skipLibCheck: true`.

`@reely/signals` is a peer dependency, which npm installs with it: an app holds one signal graph, shared with `@reely/dommy` and anything else built on it.

## A vanilla app in one file

```ts
import { defineRoutes, startRouter } from '@reely/router';

const main = document.querySelector('main') ?? document.body;

const heading = (text: string): HTMLElement => Object.assign(document.createElement('h1'), { textContent: text });

const routes = defineRoutes({
  '/': () => () => heading('Inbox'),
  '/messages/:id':
    ({ id }) =>
    () =>
      heading(`Message ${id}`),
  '/*rest':
    ({ rest }) =>
    () =>
      heading(`Nothing at /${rest}`),
});

startRouter(routes, {
  show: (page) => {
    main.replaceChildren(page());
    return main;
  },
  fail: (error) => () => heading(error.message),
});
```

That is the whole setup. Links stay plain `<a href="/messages/42">`: the router takes over a plain click on any link of the site, and back, forward and reload work as they do on an ordinary multi-page site, as long as the server answers every path with `index.html` ([Deploying](#deploying)). Below, a **move** is any change of address the router follows: a link click, back, forward or `navigate`.

- A **route** is a path pattern with the function that answers it with a page. `:id` takes one segment, `*rest` the rest of the path; the params arrive decoded and typed from the pattern, so `({ topic })` on `'/messages/:id'` does not compile.
- A **page** is whatever your app shows: here a function that makes the view, but an element or `{ title, view }` works as well. Its type is inferred from what the routes answer, and `show` and `fail` are checked against it.
- `show` puts a page on screen and returns the element it is in (or its nodes); after a move, the page's `h1` gets the focus, so a screen reader starts reading the new page.
- `fail` gives the page for whatever went wrong: a route that throws or fails to load, an address no route answers, a page that throws in `show`. Another move to that address, such as a second click on the same link, tries again, so a chunk that failed to load offline loads once the reader is back online.

## Routes

Patterns are absolute paths from the site's root (there is no base-path option) and may be written in any script (`/о-нас`, `/café`). Routes are tried in order, and one that answers `undefined` passes the address on to the next, so a route can check its params and leave the rest to a page for unknown paths. A route may answer with a promise of its page, so the page behind `import()` ships in its own chunk and loads when it is first opened. The second argument is the query.

```ts
import { defineRoutes } from '@reely/router';

interface Page {
  title: string;
  view: () => Node;
}

interface Product {
  name: string;
}

declare const catalogue: Map<string, Product>;
declare const productPage: (product: Product) => Page;
declare const searchPage: (words: string, sort: string) => Page;
declare const loadSettings: () => Promise<{ settingsPage: Page }>;
declare const notFoundPage: (path: string) => Page;

export const routes = defineRoutes({
  // an unknown slug passes on to the page for unknown paths
  '/products/:slug': ({ slug }) => {
    const product = catalogue.get(slug);
    return product && productPage(product);
  },
  '/search': (_params, query) => searchPage(query.get('q') ?? '', query.get('sort') ?? 'relevance'),
  // its own chunk, loaded when /settings is first opened
  '/settings': () => loadSettings().then(({ settingsPage }) => settingsPage),
  '/*rest': ({ rest }) => notFoundPage(`/${rest}`),
});
```

`routes` is a plain function, `(address) => Promise<Page | undefined>`, so a test calls it without a browser: `await routes('/search?q=lamp')`.

### How an address is matched

- An address is a path with its query. No address makes `routes` reject; only a route that fails does.
- Empty segments are ignored: `/cart/`, `//cart` and `/cart` are one path. A leading `//` never names a host, so `//evil.example/cart` is the path `/evil.example/cart`. A full `http:` or `https:` URL is matched by its path and query, whatever its host.
- `.` and `..` segments, percent-encoded ones too, are resolved before matching (`/files/a/../b` is `/files/b`), so a param never holds one as a whole segment.
- Params are decoded, except that a segment which would decode into a slash stays as it came: `/users/a%2Fb` gives `id` `'a%2Fb'`, and `/files/..%2Fsecret` gives `path` `'..%2Fsecret'`. So `:id` never holds a `/`, and the only slashes of `*path` separate its segments. Use `*name` for a value with slashes. A segment that is not valid percent-encoding stays as it came too.
- A param is still what a stranger typed: check it before it names a file or goes into a query or a page. It may hold a backslash, which Windows reads as a separator.

## Links and moves

A route's pattern is its name. Keep the patterns in one object, and `href` fills one in for a link: the params are type-checked and encoded, so a link and the route it opens share one path.

```ts
import { href, navigate } from '@reely/router';

const paths = { message: '/messages/:id', folder: '/folders/*path' } as const;

const link = Object.assign(document.createElement('a'), {
  href: href(paths.message, { id: '42' }), // '/messages/42'
  textContent: 'Your order has shipped',
});
document.body.append(link);

href(paths.folder, { path: 'work/2026 plans' }); // '/folders/work/2026%20plans'

// after the form is sent, from code
navigate(href(paths.message, { id: '43' }));
// a redirect takes the place of the entry it leaves, so back does not return to it
navigate('/login?next=/account', { replace: true });
```

- The router takes over a plain left click on a link of this site, inside an open shadow root too. A click with a modifier key or another button, a link with a `target` other than `_self` or with `download`, a link marked `rel="external"` (a file or a page the server answers), a link to another site, and a link to a place on the page shown stay the browser's.
- A new query (`?sort=price`) shows the page again, unless only [settings](#settings-that-stay-in-the-address) changed; a new `#place` on the page shown only scrolls to it.
- `navigate` to the URL already shown adds no history entry.

A guard is a route that sends the reader elsewhere instead of answering:

```ts
import { defineRoutes, navigate } from '@reely/router';

declare const signedIn: () => boolean;
declare const accountPage: () => Node;
declare const loginPage: (next: string) => () => Node;

export const routes = defineRoutes({
  '/account': () => {
    if (signedIn()) {
      return accountPage;
    }
    navigate('/login?next=/account', { replace: true });
    return undefined;
  },
  '/login': (_params, query) => loginPage(query.get('next') ?? '/'),
});
```

## On a server

`defineRoutes` and `href` need no DOM, so a Node server and the browser can share one table of paths. Pages are not rendered on the server: it matches paths and answers each with a status and whatever you choose to send.

```ts
import { defineRoutes, href } from '@reely/router';

// paths.ts, imported by the server and by the browser's routes
export const paths = { user: '/api/users/:id', rest: '/*rest' } as const;

// what this server answers with; any value can be a page, such as a handler per method
interface Reply {
  writeHead: (status: number, headers?: Record<string, string>) => unknown;
  end: (body: string) => unknown;
}
type Answer = (reply: Reply) => void;

const json =
  (status: number, body: unknown): Answer =>
  (reply) => {
    reply.writeHead(status, { 'content-type': 'application/json' });
    reply.end(JSON.stringify(body));
  };

declare const users: Map<string, string>;

const routes = defineRoutes({
  // nothing for an unknown id: the next route answers
  [paths.user]: ({ id }) => {
    const name = users.get(id);
    return name === undefined ? undefined : json(200, { name, self: href(paths.user, { id }) });
  },
  [paths.rest]: () => json(404, { error: 'not found' }),
});

// `createServer(serve).listen(3000)`, with `createServer` of `node:http`
export const serve = async (request: { url?: string | undefined }, reply: Reply): Promise<void> => {
  const answer = await routes(request.url ?? '/');
  (answer ?? json(404, { error: 'not found' }))(reply);
};
```

- A route gets the params and the query, nothing else: there is no method routing, request context or middleware. Answer with a function that takes the request, or with a handler per method, and check the method yourself.
- A route that returns nothing passes the address on. One that writes the response itself and returns nothing lets the next route write it again: return the answer instead.
- Empty segments are ignored, so `//admin` is `/admin`: check access in the route, not by a path prefix in a proxy.
- A route that throws rejects the promise: catch it, or the request is left unanswered.
- `startRouter` is for the browser, or runs anywhere with a `memoryHistory` (Node too, where its `show` gets whatever your pages are). `navigate`, `currentPath()`, `currentQuery()` and `pageLoading()` need a browser.

## Deploying

- The server must answer every path of the app with its `index.html`, or a reload on `/messages/42` is the server's own 404. On Netlify that is `/*  /index.html  200` in `_redirects`, in nginx `try_files $uri $uri/ /index.html;`.
- There is no base option. An app under a sub-path writes it into its patterns (`'/admin/users'`, which `href` then includes), tells the bundler where its files are (Vite's `base: '/admin/'`), and has the server fall back to `/admin/index.html`.
- The router takes over the links to every path of the site, not only the app's own. Mark a link that leaves the app's part of the site `rel="external"`, so the browser loads it:

```ts
const legacy = Object.assign(document.createElement('a'), { href: '/old/report.html', textContent: 'Old report' });
legacy.rel = 'external';
document.body.append(legacy);
```

## Testing

`routes` is a plain function, so a test calls it without a browser: `await routes('/messages/7')`. To test moves, start the router on a `memoryHistory` and move with its `navigate`; its `url()` starts with `https://reely.invalid`, since a URL needs an origin and `.invalid` is reserved never to exist. The browser's `navigate`, `currentPath()`, `currentQuery()` and `pageLoading()` follow only the browser's router: test what uses them with that router in jsdom, which has `location` and `history`:

```ts
import { defineRoutes, memoryHistory, startRouter } from '@reely/router';

const routes = defineRoutes({ '/': () => 'Inbox', '/messages/:id': ({ id }) => `Message ${id}` });
const history = memoryHistory('/');
const shown: string[] = [];

const router = startRouter(routes, {
  history,
  show: (page) => {
    shown.push(page);
    return [];
  },
  fail: (error) => error.message,
});
history.navigate('/messages/7'); // then wait for `shown` to end with 'Message 7'
router.stop();
```

## Layouts

There are no nested routes and no outlet. What stays on screen goes outside the router: `show` fills one element, so a header or a sidebar beside it is built once; with dommy, put them around `<Router>`. A layout shared by a few screens is a function their routes call, built again on each move, so keep its state outside (in a signal).

## Settings that stay in the address

Some query params do not select a page: the language, the currency, a theme. Name them in `keep`, and the router treats them as settings of the app. Routes never see them; a link without one takes it along, so the reader keeps their language from page to page; and a change to one alone is not a move, so nothing is shown again, scrolled or refocused.

```ts
import { defineRoutes, navigate, startRouter } from '@reely/router';

const main = document.querySelector('main') ?? document.body;
const heading = (text: string): HTMLElement => Object.assign(document.createElement('h1'), { textContent: text });

// `/pricing?lang=de` and a link to `/faq` from it lead to `/faq?lang=de`; no route reads `lang`
startRouter(
  defineRoutes({
    '/pricing': () => () => heading('Pricing'),
    '/faq': () => () => heading('FAQ'),
  }),
  {
    keep: ['lang'],
    show: (page) => {
      main.replaceChildren(page());
      return main;
    },
    fail: (error) => () => heading(error.message),
  }
);

// switching the language: the same page, the address now says so, and a copied link opens in German
const address = new URL(location.href);
address.searchParams.set('lang', 'de');
navigate(address, { replace: true });
```

The page reads its setting from the query, read like a signal and updated on every change of address, one that only changes a setting too: `currentQuery().get('lang')` for the browser's router, `router.query()` on the router `startRouter` returns (and `query()` on a `memoryHistory`). Like `path()`, it is that of the page shown: while the next page loads, it does not change under the one still on screen.

```ts
import { effect } from '@reely/signals';
import { currentQuery } from '@reely/router';

// follows a switch of language, and the way back to an entry that names another one
effect(() => {
  document.documentElement.lang = currentQuery().get('lang') ?? 'en';
});
```

`keep` fills in only a setting the address leaves out. Back to an entry made with an older value brings that value back; an app that wants the current value everywhere writes it into the address after each move, as the [free-dom site](https://reely-free-dom.netlify.app) does:

```ts
import { effect } from '@reely/signals';
import { currentPath, navigate } from '@reely/router';

declare const language: () => string; // the language shown now, read like a signal

effect(() => {
  currentPath();
  const address = new URL(location.href);
  address.searchParams.set('lang', language());
  navigate(address, { replace: true });
});
```

A move cannot drop a kept setting either: set it to empty (`?lang=`) instead.

## Search as you type

A new query is a new page, so a page that writes each keystroke into `?q=` would be built again under the reader's fingers, and the focus would move to its heading. Keep `q` instead: typing then changes a setting, not the page, and the results follow `currentQuery()`.

```ts
import { effect } from '@reely/signals';
import { currentQuery, defineRoutes, navigate, startRouter } from '@reely/router';

const main = document.querySelector('main') ?? document.body;
const products = ['Desk lamp', 'Floor lamp', 'Oak chair'];

const searchPage = (): Node => {
  const input = Object.assign(document.createElement('input'), { type: 'search', ariaLabel: 'Search' });
  const results = document.createElement('p');
  input.addEventListener('input', () => {
    // in place: one history entry for the whole search, not one for each letter
    navigate(`/search?${new URLSearchParams({ q: input.value })}`, { replace: true });
  });
  effect(() => {
    const words = currentQuery().get('q') ?? '';
    input.value = words;
    results.textContent = products.filter((name) => name.toLowerCase().includes(words.toLowerCase())).join(', ');
  });
  const page = document.createElement('section');
  page.append(input, results);
  return page;
};

startRouter(defineRoutes({ '/search': () => searchPage }), {
  keep: ['q'],
  show: (page) => {
    main.replaceChildren(page());
    return main;
  },
  fail: (error) => () => document.createTextNode(error.message),
});
```

A link to `/search?q=lamp` still opens that search, and Back from another page returns to it. As any setting, `q` is kept from page to page and routes never see it; a link with `?q=` empties it.

## The path shown, and the page loading

`startRouter` returns the router. Its `path()`, `query()` and `loading()` read like signals, so an effect that reads them follows every move.

```ts
import { effect } from '@reely/signals';
import { startRouter } from '@reely/router';
import type { Routes } from '@reely/router';

declare const routes: Routes<() => Node>;

const main = document.querySelector('main') ?? document.body;
const menu = Array.from(document.querySelectorAll<HTMLAnchorElement>('nav a'));
const bar = document.querySelector('progress') ?? document.createElement('progress');

const router = startRouter(routes, {
  show: (page) => {
    main.replaceChildren(page());
    return main;
  },
  fail: (error) => () => document.createTextNode(error.message),
});

// the menu marks the page shown
effect(() => {
  for (const link of menu) {
    link.ariaCurrent = link.pathname === router.path() ? 'page' : null;
  }
});

// the page shown stays until the next one has loaded: say that one is coming
effect(() => {
  bar.hidden = !router.loading();
  main.ariaBusy = String(router.loading());
});
```

Only the latest move counts: a page still loading when the reader clicks another link is dropped. For the browser's router, `currentPath()`, `currentQuery()` and `pageLoading()` read the same values anywhere in the app, without the router object: a progress bar in the header needs only `pageLoading()`.

## Scroll and focus

The browser's router opens each page the way the reader expects:

- a new page at the top, or at the place its URL names (`/faq#returns`), with focus on its heading or on that place. If web fonts are still loading then, the scroll waits for `document.fonts.ready`, for three seconds at most, since they change the height of the text above the place: the reader sees one move. A reader who uses the wheel, pointer or keyboard meanwhile is not moved ([nor one who did before the router started](#a-page-read-before-the-router-starts));
- back, forward and a reload where the reader had scrolled it, kept in the history entry's state. When that leaves the heading above the window, back and forward focus the first link or text in view after it instead, so the next Tab does not jump to the top;
- the browser's own scroll restoring stays off while the router runs, since a page that loads after the move would be scrolled before it is there.

### A page read before the router starts

A prerendered or server-rendered page can be read while its scripts are still on their way. The browser has then taken the reader to the `#place` itself, and they may have scrolled on; the router cannot know, since a swipe leaves no trace to ask for later (not even `navigator.userActivation`). Record it from the head of the page, before anything loads:

```html
<script>
  for (const type of ['wheel', 'pointerdown', 'keydown']) {
    addEventListener(type, () => (document.documentElement.dataset.moved = ''), { capture: true, once: true, passive: true });
  }
</script>
```

and say so to the router:

```ts
import { defineRoutes, startRouter } from '@reely/router';

startRouter(defineRoutes({ '/faq': () => 'How to return an order' }), {
  show: (text) => {
    document.body.textContent = text;
    return document.body;
  },
  fail: (error) => error.message,
  readerMoved: () => 'moved' in document.documentElement.dataset,
});
```

`readerMoved` is asked once, for the first page: when it returns true the router neither scrolls to the place nor, after a reload, to where the reader had been. Later moves scroll as usual.

## A router inside part of the page

A widget, a dialog or a help panel can have pages of its own and leave the address bar alone. `memoryHistory(start)` keeps the address in memory; `followLinks(root, navigate)` hands it the plain clicks on the links inside `root`. A relative link is resolved against the memory address (so `href="7"` on `/orders/3` goes to `/orders/7`). The memory history has no back stack, so `replace` changes nothing there. It needs no DOM, so it runs in Node too:

```ts
import { defineRoutes, followLinks, href, memoryHistory, startRouter } from '@reely/router';

const panel = document.createElement('aside');
const paths = { topics: '/', topic: '/topics/:slug' } as const;
const text = (content: string): Node => document.createTextNode(content);

const help = memoryHistory(paths.topics);
followLinks(panel, help.navigate);

startRouter(
  defineRoutes({
    [paths.topics]: () => () => text('How can we help?'),
    [paths.topic]:
      ({ slug }) =>
      () =>
        text(`About ${slug}`),
  }),
  {
    history: help,
    show: (page) => {
      panel.replaceChildren(page());
      return panel;
    },
    fail: (error) => () => text(error.message),
  }
);

help.navigate(href(paths.topic, { slug: 'returns' })); // from code, the same way
console.log(help.path(), help.loading()); // the path shown and the next page loading, read like signals
```

After a move, the page's `h1` gets the focus, or, if it has none, its first heading of any level (a widget's pages often start at `h2`). A `memoryHistory` never scrolls and ignores a `#place`.

## Moves from code

`navigate` moves as a click on a link does, so keys, forms and timers can move the router too:

```ts
import { href, navigate } from '@reely/router';

const paths = { photo: '/photos/:id', album: '/photos' } as const;
const photos = ['harbour', 'meadow', 'dunes'];

declare const shownPhoto: () => string; // the id of the photo shown, from the router's path()

document.addEventListener('keydown', (event) => {
  const next = photos[(photos.indexOf(shownPhoto()) + 1) % photos.length] ?? '';
  if (event.key === 'ArrowRight') {
    navigate(href(paths.photo, { id: next }));
  } else if (event.key === 'Escape') {
    navigate(href(paths.album));
  }
});

const search = document.querySelector('form');
search?.addEventListener('submit', (event) => {
  event.preventDefault();
  const words = new FormData(search).get('q');
  navigate(`/search?${new URLSearchParams({ q: String(words ?? '') })}`);
});
```

## Stopping

`router.stop()` stops following moves and gives scrolling back to the browser. A router started under an owner of `@reely/signals` (a render of `@reely/dommy`, an effect run, `withOwner`) stops with it, and so does `followLinks`.

## With dommy

[`@reely/dommy/router`](https://www.npmjs.com/package/@reely/dommy) puts this router in a component: `<Router routes={routes} catch={...} />` renders each page under its own owner and takes it down at the next move, and takes `keep` as well. Given a `history`, it runs inside a widget. That entry also re-exports `defineRoutes`, `href`, `navigate`, `currentPath`, `currentQuery`, `pageLoading`, `memoryHistory` and `followLinks`, with their types; `startRouter` it does not, and `effect` comes from `@reely/signals` or `@reely/dommy`:

```tsx
import { defineRoutes, followLinks, href, memoryHistory, Router } from '@reely/dommy/router';

const paths = { topics: '/help', topic: '/help/:slug' } as const;

const routes = defineRoutes({
  [paths.topics]: () => () => <h2>How can we help?</h2>,
  [paths.topic]:
    ({ slug }) =>
    () => <h2>About {slug}</h2>,
});

export const HelpWidget = (): Node => {
  const help = memoryHistory(paths.topics);
  const widget = (
    <aside>
      <nav>
        {['returns', 'delivery'].map((slug) => (
          <a
            href={href(paths.topic, { slug })}
            aria={{ ariaCurrent: () => (help.path() === href(paths.topic, { slug }) ? 'page' : null) }}
          >
            {slug}
          </a>
        ))}
      </nav>
      <Router routes={routes} history={help} catch={(error) => <p role='alert'>{error.message}</p>} />
    </aside>
  );
  followLinks(widget, help.navigate);
  return widget;
};
```

## API

- `defineRoutes(table)`: the routes of a table of path patterns, `(address) => Promise<Page | undefined>`.
- `startRouter(routes, { show, fail, history, keep })`: shows the page of the current address and keeps following it; returns `{ path, query, loading, navigate, stop }`. `keep` names the query params that are settings, not pages.
- `href(pattern, params)`: a URL from a pattern, typed and encoded.
- `navigate(to, { replace })`: goes to a URL in the browser; `replace` takes the current entry's place, and on the same path keeps where the page was scrolled. A URL of another origin loads through `location`, so check one that came from the address or a user before passing it on.
- `currentPath()`, `currentQuery()` and `pageLoading()`: the path and query (`URLSearchParams`) of the page the browser's router shows, and whether the next one is loading, read like signals.
- `memoryHistory(start)`: a history in memory, for a router inside part of the page; `path()`, `query()`, `loading()` and `navigate()` on it.
- `followLinks(root, navigate)`: sends the plain clicks on the links inside `root` to `navigate`; returns a function that stops it.
- Types: `Routes`, `RouteTable`, `ParamsOf`, `HrefParams`, `PageOf`, `Router`, `RouterOptions`, `Shown`, `RouterHistory`, `NavigateOptions`.

## Changelog

Every version is tagged [`release/@reely/router/<version>`](https://github.com/JsPowWow/reely/tags); what went into it is in the
[commits of this package](https://github.com/JsPowWow/reely/commits/main/packages/router).

## License

MIT
