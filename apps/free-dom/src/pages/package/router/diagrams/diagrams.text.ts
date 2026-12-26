import { localized } from '../../../../i18n/localized';

const en = {
  click: {
    title: 'What happens on a click',
    alternative:
      'A click on a link of this site changes the address; a link of another site, or a click with a modifier key, is left to the browser. The routes are then tried from top to bottom: one that returns undefined lets the next try, and if none answers, fail (catch in dommy) gets an error. While the page loads, the old one stays and loading is true, and a newer click drops it. The page is shown, scrolled to the top or to its #place, and its h1 takes the focus.',
    click: 'Click on a link',
    mine: 'This site, plain left click?',
    browser: 'No: the browser does it',
    url: 'Yes: the address changes',
    routes: 'Routes, top to bottom',
    next: '`undefined`: try the next',
    none: 'None answers, or one throws: `fail`',
    loading: 'Still loading? The old page stays, `loading()` is true; a newer click drops this one',
    show: '`show(page)` puts it on screen',
    after: 'Scrolls to the top or the `#place`, focuses the `h1`',
    skipped: 'no match',
    wins: 'answers',
  },
  params: {
    title: 'From a pattern to typed params',
    alternative:
      'The address /inbox/42 is matched by the pattern /:folder/:id. The segment inbox becomes the param folder and 42 becomes id, so the route receives folder inbox and id 42 and answers with the message page.',
    address: 'Address',
    pattern: 'Pattern',
    params: 'Route gets',
    page: 'Page',
    pageName: 'the message 42 of the inbox',
  },
  address: {
    title: 'What each part of an address does',
    alternative:
      'In /shop/lamps?sort=price&q=oak#reviews the path /shop/lamps picks the route and fills its params. sort=price is the second argument of the route, query. q=oak, named in keep, is a setting read with currentQuery, and no route sees it. The part #reviews is where the router scrolls and focuses.',
    path: 'picks the route, fills `params`',
    query: 'the route’s second argument, `query`',
    kept: 'in `keep`: a setting, read with `currentQuery()`',
    hash: 'the router scrolls there and focuses it',
  },
  shared: {
    title: 'One table of paths, two sides',
    alternative:
      'A module paths.ts holds the patterns. The Node server imports it, matches the request with defineRoutes and answers with a status and JSON. The browser imports the same module, matches the address and shows a page. Both build links with href, so the two sides cannot drift apart.',
    file: 'paths.ts',
    server: 'Server (Node)',
    serverSteps: ['`defineRoutes` matches the request', 'status, then JSON or index.html'],
    browser: 'Browser',
    browserSteps: ['`defineRoutes` matches the address', '`show` puts the page on screen'],
    both: 'Both import the patterns and build links with `href`',
  },
};

export type DiagramsText = typeof en;

export const diagramsText = localized(en, () => import('./diagrams.text.ru').then((module) => module.ru));
