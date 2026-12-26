import { Show, signal } from '@reely/dommy';
import { listen } from '@reely/dommy-kit';
import { hasPropertyRecord, isSomeFunction } from '@reely/utils';

import exampleCss from '../../../site/example.module.css';
import { Prose } from '../../../site/prose';
import { ExamplePanels } from '../package.example';
import { packageText } from '../package.text';
import { routerText } from './router.text';

import css from './router.page.module.css';

import type { PackageExample } from '../package.examples';

/**
 * A live demo of the router behind its title and one line, mounted when first opened and kept from then
 * on. An address that names it, as `#demo-router` or by its title, opens it.
 */
export const DemoFold = ({ example }: { example: PackageExample }): Node => {
  const { id } = example;
  const foldId = `demo-${id}`;
  const titleId = `${id}-title`;
  const named = (): boolean => [`#${foldId}`, `#${titleId}`].includes(location.hash);

  const open = signal(named());
  const mounted = signal(named());
  const show = (shown: boolean): void => {
    open.value = shown;
    mounted.value ||= shown;
  };
  // a link clicked again changes no hash, and only `popstate` tells of it
  listen(window, ['hashchange', 'popstate'], () => {
    if (!named() || open.peek()) return;
    show(true);
    // the demo made the page longer: a place near its end can only now come to the top
    const fold = document.getElementById(foldId);
    if (isSomeFunction(fold?.scrollIntoView)) fold.scrollIntoView();
  });

  return (
    <details
      id={foldId}
      className={css.fold}
      open={() => open.value}
      onToggle={(event) => show(event.currentTarget.open)}
    >
      <summary className={css.foldToggle}>
        <h3 id={titleId} className={css.foldTitle}>
          {() => packageText().examples[id].title}
        </h3>
        <span className={css.shows} data-shows=''>
          <Prose
            text={() => {
              const { shows } = routerText().demos;
              return hasPropertyRecord(id, shows) ? shows[id] : '';
            }}
          />
        </span>
      </summary>
      <div className={`${exampleCss.example} ${exampleCss.demoFirst} ${css.demo}`}>
        <header className={exampleCss.exampleHeading}>
          <p className={exampleCss.claim}>{() => packageText().examples[id].claim}</p>
          <p className={css.note} data-new-tab=''>
            <Prose text={() => routerText().demos.newTab} />
          </p>
        </header>
        <Show when={mounted}>{() => <ExamplePanels example={example} />}</Show>
      </div>
    </details>
  );
};
