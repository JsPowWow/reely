import { localized } from '../../i18n/localized';
import { DocLink } from '../docs/docs.live';

import type { DommyExampleId } from './dommy.examples';

const en = {
  documentTitle: '@reely/dommy: real DOM, one write per change',
  title: 'Real DOM. One write per change.',
  pitch:
    'Tag factories and JSX build real DOM, and each signal is bound to the one node it changes. No virtual DOM, no re-render, no third-party dependencies.',
  builtWith: 'This page, its examples and their write counters are built with reely.',
  examples: {
    signals: {
      title: 'One keystroke, two text edits',
      claim:
        'Type in the Username field and watch the write counter: each keystroke makes two text edits and nothing else. The page address and the characters left are the two text nodes bound to the username, so they are all a change has to touch. Clear the field and the address falls back to @you.',
    },
    elements: {
      title: 'The element itself',
      claim:
        'Click Add to cart: the button pops, and the write counter stays at zero. A tag factory returns the real HTMLButtonElement, typed as one, so addButton.animate() runs on it with no ref, and an animation writes nothing to the DOM. Under reduced motion the button pulses instead.',
    },
    lists: {
      title: 'Rows move, they are not rebuilt',
      claim:
        'Type a note in any row, then click Reverse or First to last. The counter shows nodes moved and none added, and your note travels with its row: For keeps one row per key and moves it when the order changes.',
    },
    async: {
      title: 'Only the latest answer',
      claim:
        'Type eff quickly. This server answers shorter queries later, as a slow network might: eff comes back first, then ef and e. Await shows the answer to the latest query and drops the late ones; their count is under the results.',
    },
  } satisfies Record<DommyExampleId, { title: string; claim: string }>,
  compare: {
    link: 'How it compares',
    title: 'Next to other libraries',
    lead: 'dommy is not the smallest: VanJS is about a quarter of its size. Solid works the closest way and has far more around it.',
    caption:
      'A counter button written with each, bundled with esbuild and gzipped. React 19.3, Solid 1.9, Preact 11.3 with Signals 2.12, VanJS 1.6 and Lit 3.3 were measured in December 2026; dommy is measured when this site is built.',
    columns: {
      library: 'Library',
      updates: 'What a change does',
      compiler: 'Compiler',
      jsx: 'JSX',
      size: 'Counter, gzip',
      ecosystem: 'Around it',
    },
    rows: {
      dommy: {
        updates: 'A signal writes the node bound to it',
        compiler: 'No plugin',
        jsx: 'Yes, or plain factories',
        ecosystem: 'The reely packages only',
      },
      react: {
        updates: 'Components run again, a virtual DOM is compared',
        compiler: 'No; React Compiler is optional',
        jsx: 'Yes',
        ecosystem: 'The largest by far',
      },
      solid: {
        updates: 'A signal writes the node bound to it',
        compiler: 'Yes, for its JSX',
        jsx: 'Yes',
        ecosystem: 'Router, SolidStart, component libraries',
      },
      preact: {
        updates: 'A virtual DOM; a signal placed in markup writes its text directly',
        compiler: 'No plugin',
        jsx: 'Yes',
        ecosystem: 'Much of React’s, through preact/compat',
      },
      vanjs: {
        updates: 'A state writes the node bound to it',
        compiler: 'None, JSX is not used',
        jsx: 'No, tag functions',
        ecosystem: 'A few add-ons of its own',
      },
      lit: {
        updates: 'A web component renders its template again and writes the parts that changed',
        compiler: 'None',
        jsx: 'No, tagged templates',
        ecosystem: 'Its elements work in any page or framework',
      },
    },
    whenNotTitle: 'When not to pick dommy',
    whenNot: [
      'You need server rendering or hydration: dommy renders in the browser only.',
      'You want ready component libraries, devtools and many people who already know it: take React.',
      'You need error boundaries or context: dommy has neither.',
      'You need a stable 1.0 API: dommy is 0.x, and a minor release may change it.',
      'Your users run browsers older than Chrome 116, Firefox 124 or Safari 17.4.',
    ],
    readme: 'Coming from React or Solid: what is named differently, and what to use for what dommy lacks',
  },
  numbers: {
    title: 'Size and speed',
    caption: 'Sizes minified and gzipped, measured when the site is built',
    signalsOnly: 'An app that uses only signals ships',
    jsxApp: 'A JSX app with For, Show and mount ships',
    wholePackage: 'The whole package',
    Note: (): Node => (
      <>
        Bundled with esbuild. Time a 500-row board in your own browser on{' '}
        <DocLink slug='performance'>Size and speed</DocLink>.
      </>
    ),
    stepByStep: 'See it built step by step',
    github: 'Source on GitHub',
  },
};

/** The words of the dommy page, its examples' titles and claims included. */
export type DommyText = typeof en;

export const dommyText = localized(en, () => import('./dommy.text.ru').then((module) => module.ru));
