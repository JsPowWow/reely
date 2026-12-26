import { Prose } from '../../../site/prose';
import { docHref } from '../../../site/site.paths';
import { StartSnippet } from '../package.snippets';
import { ClickFlow } from './diagrams/click.flow';
import { dommyStartSource } from './router.snippets';
import { routerText } from './router.text';
import { BackToContents, Code, Topic } from './router.topic';

import css from './router.page.module.css';

const contents = [
  'start',
  'click',
  'rules',
  'address',
  'moves',
  'loading',
  'layouts',
  'server',
  'deploy',
  'tests',
  'demos',
  'api',
] as const;

export const Contents = (): Node => (
  <nav id='contents' className={css.contents} data-contents='' aria={{ ariaLabel: () => routerText().contents.label }}>
    <ul>
      {contents.map((id) => (
        <li>
          <a href={`#${id}`}>{() => routerText().contents[id]}</a>
        </li>
      ))}
    </ul>
  </nav>
);

const dommyNotes = ['version', 'entry', 'options', 'vanilla'] as const;

/** The whole app, in the two ways there are, then what a click does. */
export const IntroTopics = (): Node => (
  <>
    <div id='start'>
      <StartSnippet name='router' />
      <div className={css.withDommy}>
        <p>
          <Prose text={() => routerText().start.dommy} />
        </p>
        <Code source={dommyStartSource} caption='main.tsx' fold={false} />
        <ul className={css.notes}>
          {dommyNotes.map((note) => (
            <li>
              <Prose text={() => routerText().start[note]} />
            </li>
          ))}
        </ul>
        <a className={css.more} href={docHref('routing')}>
          {() => routerText().start.docs}
        </a>
      </div>
      <BackToContents />
    </div>
    <Topic id='click' text={() => routerText().click} section='scroll-and-focus'>
      <ClickFlow />
    </Topic>
  </>
);
