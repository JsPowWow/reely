import { mount } from '@reely/dommy';
import { noop } from '@reely/utils';

import { hasOrigin } from '../highlight/element.origins';
import { DocsPage } from '../pages/docs/docs.page';
import { docTopics } from '../pages/docs/docs.topics';
import { DommyPage } from '../pages/dommy/dommy.page';
import { EvolutionPage } from '../pages/evolution/evolution.page';
import { evolutionSteps } from '../pages/evolution/evolution.steps';
import { LabsPage } from '../pages/labs/labs.page';
import { PackagePage } from '../pages/package/package.page';
import { pagedPackages } from '../site/site.packages';
import { allExamples } from '../testing/package.testing';

import css from './demo.module.css';

const pages: readonly (readonly [string, () => Node])[] = [
  ...evolutionSteps.map(({ slug }) => [`evolution/${slug}`, (): Node => <EvolutionPage slug={slug} />] as const),
  ...docTopics.map(({ slug }) => [`docs/${slug}`, (): Node => <DocsPage slug={slug} />] as const),
  ...pagedPackages.map(
    (name) => [`package/${name}`, (): Node => <PackagePage name={name} examples={allExamples[name]} />] as const
  ),
  ['dommy', (): Node => <DommyPage />],
  ['labs', (): Node => <LabsPage />],
];

// elements no line of the listing makes by name, and why
const unavoidable: Readonly<Record<string, readonly string[]>> = {
  // `address.view` renders `<Tag>`, a tag chosen at run time, so they take the lines of the `<div>` around
  'docs/advanced': ['pre.', 'span.'],
  // the router demos' frame is built by `frame.ts`, which no listing shows
  'package/router': ['div.app', 'div.body', 'nav.menu', 'p.address', 'section.page'],
  // `ConsoleEcho` around the demo is not part of its module
  'package/logger': ['code.', 'div.console', 'div.echoed', 'p.consoleTitle', 'pre.'],
  // the wrapper that keeps the meter from flashing the standings is not part of their module
  'package/dommy-kit': ['div.'],
  // `orders.dml` passes `li` to `appending` instead of calling it, which is the lab's point
  labs: ['li.'],
};

/**
 * The elements of every demo with a listing that have no record of their own, or whose lit lines do
 * not name their tag, by `tag.class`.
 */
const unnamed = (host: Element): string[] =>
  Array.from(host.querySelectorAll('figure')).flatMap((meter) => {
    const pane = meter.nextElementSibling;
    return pane === null
      ? []
      : Array.from(meter.querySelectorAll(`.${css.stage} *`)).flatMap((element) => {
          element.dispatchEvent(new Event('pointerover', { bubbles: true }));
          const lit = Array.from(pane.querySelectorAll(`.${css.lit}`), (line) => line.textContent).join('');
          const tag = element.localName;
          const named = new RegExp(`<${tag}\\b|\\b${tag}\\(|\\(\\s*'${tag}'`).test(lit);
          return named && hasOrigin(element) ? [] : [`${tag}.${element.getAttribute('class')?.split(/_+/)[1] ?? ''}`];
        });
  });

describe('the lines of every demo', () => {
  let dispose: VoidFunction = noop;

  beforeEach(() => {
    vi.useFakeTimers();
    Element.prototype.animate = vi.fn();
  });
  afterEach(() => {
    dispose();
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'animate');
  });

  it.each(pages)('name each element of %s, at first and after its buttons', { timeout: 30_000 }, async (name, page) => {
    vi.spyOn(console, 'error').mockImplementation(noop);
    const host = document.createElement('div');
    // jsdom cannot leave the page; a demo's own router has followed its link by now
    host.addEventListener('click', (event) => event.preventDefault());
    dispose = mount(host, page);
    await vi.advanceTimersByTimeAsync(0);
    const atFirst = unnamed(host);

    host.querySelectorAll<HTMLElement>('figure button, figure a').forEach((control) => control.click());
    await vi.advanceTimersByTimeAsync(7000);

    expect([...new Set([...atFirst, ...unnamed(host)])].sort()).toEqual(unavoidable[name] ?? []);
  });
});
