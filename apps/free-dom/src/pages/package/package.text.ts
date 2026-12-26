import { localized } from '../../i18n/localized';

import type { PagedPackage } from '../../site/site.packages';

interface ExampleText {
  title: string;
  claim: string;
}

const en = {
  version: 'Version',
  readme: 'Read the README',
  npm: 'See it on npm',
  console: 'What reached the console',
  inDommyDocs: 'See them drive the DOM in dommy’s docs',
  start: {
    title: 'Paste and run',
    claim: 'A whole program: install the package, paste this into a TypeScript module of an empty page, and it runs.',
  },
  canvas: {
    title: 'A sharp canvas in one call',
    claim:
      'canvasFit(canvas) returns a computed of { ctx, width, height, dpr }: the 2d context, the size in CSS pixels and the screen’s pixel ratio. Read it in an effect and draw in CSS pixels; give the canvas its size in CSS. Paste this into a TypeScript module of an empty page and click the line.',
  },
  examples: {
    basics: {
      title: 'One tracker blocked, the order still counted',
      claim:
        'Click Place the order. The Ads pixel throws, as it would behind an ad blocker, and Product analytics and Data warehouse count the event all the same: forEachSettled calls every tracker, then throws the error once each has had its turn. The line under the button is messageOf at work: it reads a message out of whatever was thrown.',
    },
    signals: {
      title: 'Two changes, one save',
      claim:
        'Click One more: the quantity changes, the computed total follows, and the effect saves the draft once more, as its count shows. Now click Order 10 for the team. It sets the quantity and the discount inside one batch, so the effect runs once for both changes and the count goes up by one, not two. The signals know no DOM; dommy binds them here.',
    },
    router: {
      title: 'A mail client where every message has an address',
      claim:
        'Open a folder, then a letter: each is an address, /:folder/:id, and its route gets the params already typed. The links come from href and the same patterns. Try the folder that is not there, archive: its route returns undefined, so the next pattern, the page for unknown paths, answers.',
    },
    routerGuard: {
      title: 'A guard that sends you to sign in, and back',
      claim:
        'Orders and Account open only for a signed-in reader. Signed out, the route sends you to /login?next=… and returns undefined; signing in takes you on to next. Both moves pass { replace: true }, so the sign-in page never clogs Back.',
    },
    routerHelp: {
      title: 'With dommy: a help widget with pages of its own',
      claim:
        '<Router> gets its own history, so the widget has pages while the site’s address stays put; followLinks hands it the widget’s links. The menu marks the current topic, and the bar under the address shows loading() while a topic is being fetched. A topic no route answers lands in catch.',
    },
    routerKeep: {
      title: 'With dommy: a currency that rides along',
      claim:
        'keep names the query params that are settings of the app, not pages. Pick USD, open a lamp, go back: the currency stays in the address, and no route sees it. Now type a quantity and switch the currency: only a setting changed, so the page is not built again and your number stays.',
    },
    'dommy-kit': {
      title: 'A text size that outlives a reload',
      claim:
        'Pick Large and reload the page: the text comes back large, because persisted keeps the signal in localStorage. Open this page in a second tab, pick Small there, and this tab follows: persisted listens for writes from other tabs. The line at the bottom is media following prefers-color-scheme; switch your system theme and watch it change. Both stop with the render that made them.',
    },
    kitLive: {
      title: 'Standings that change five times a second',
      claim:
        'A timer adds points five times a second. The numbers follow each tick, and throttled recomputes the order at most once a second; flip slides the rows that move, and later lights the car that has just taken the lead. Frequent updates are fine: since dommy-kit 0.2.10, a later flip that does not move a row lets its slide finish. Under reduced motion the rows change places without sliding.',
    },
    emitter: {
      title: 'A notice every part of the app hears',
      claim:
        'Click Save the profile. The chat widget’s listener throws, yet the toast appears and the unread badge counts one: emit calls every listener on the typed channel and throws the widget’s error only once all have run, as the line at the bottom says. Lose the connection sends another notice the same way; the last three stay on screen.',
    },
    queue: {
      title: 'Two crews, five cars',
      claim:
        'Click Box all cars and watch the statuses. Never more than two cars are working: an AsyncQueue with a concurrency of 2 starts the next car the moment a crew is free. Falcon is done first, so Lynx goes in while Comet is still being served. When the last car leaves, the queue says drain and the line reads All cars served.',
    },
    'state-machine': {
      title: 'Start lights that cannot be fooled',
      claim:
        'Click Launch on the grid: the machine refuses it and nothing happens. Click Arm the lights: five lights come on a second apart and go out after a hold you cannot guess. Launch while they are lit and it is a jump start; launch after they go out and the machine times your reaction. The buttons send their events without checking the state; the machine alone decides what each one means. Reset puts you back on the grid.',
    },
    'simple-store': {
      title: 'The coupon banner hears only of coupons',
      claim:
        'Click Add an item a few times: the badge hears every change and the coupon banner none, because the banner subscribes to a select of the coupon, not to the whole cart. Apply SPRING10 and both hear it. Apply it again and neither does: the same coupon is no change at all. No signals here; each view subscribes to the ObjectStore by hand.',
    },
    logger: {
      title: 'A checkout you can listen to',
      claim:
        'Click Restore the cart and look at the console under the demo: nothing, because the checkout scope from scopedLogger stays silent until it is enabled. Tick Log the checkout scope, click again, and the line is there. Fail the payment writes through the default scope, which always logs. Work out the total shows logWith: it logs the prices, then the total, between the steps of a promise chain, and passes each value on.',
    },
    async: {
      title: 'Exchange rates on a bad day',
      claim:
        'Click Load the rates and watch the attempts come in. The first fails with HTTP 503, and retry waits 500 ms. The second hangs; retry cuts it at its 1.5 s timeout and waits 1000 ms, twice as long. The third gets the rates. Leave the page while it is still trying, and its signal cancels whatever is left.',
    },
    colors: {
      title: 'A whole button from one brand colour',
      claim:
        'Pick a brand colour, then hover over Start free trial and press it: lighten and darken made those two shades from your colour. getContrastRatio measures black and white text on it; the button takes whichever contrasts more, and the line under it checks that against the 4.5:1 of WCAG AA. Move the colour towards a pale yellow and the text turns black.',
    },
    strings: {
      title: 'Blog addresses from post titles',
      claim:
        'Edit the post title. capitalize gives every word a capital, in any script, and slugify makes the address under it: spaces become hyphens, and anything but letters, digits and hyphens goes, the “!” too. Type Café or Łódź and the Latin letters lose their accents; type a title in Cyrillic and it stays Cyrillic. plural picks “word” or “words” for the count of them in the address.',
    },
  } satisfies Record<PagedPackage, ExampleText> & Record<string, ExampleText>,
};

export type PackageText = typeof en;

export const packageText = localized(en, () => import('./package.text.ru').then((module) => module.ru));
