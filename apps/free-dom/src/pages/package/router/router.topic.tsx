import type { ReelyNode } from '@reely/dommy';

import { SourceView } from '../../../demo/source.view';
import exampleCss from '../../../site/example.module.css';
import { Prose } from '../../../site/prose';

import css from './router.page.module.css';

import type { SourceLines } from '../../../highlight/source.types';

const readme = 'https://github.com/JsPowWow/reely/tree/main/packages/router';

interface TopicProps {
  id: string;
  text: () => { title: string; claim: string; more?: string };
  /** The README section where the depth lives, by its GitHub anchor. */
  section?: string;
  children?: ReelyNode;
}

/** One topic of the page: what it is in a few lines, its picture or code, and the way into the README. */
export const Topic = ({ id, text, section, children }: TopicProps): Node => (
  <section id={id} className={`${exampleCss.example} ${css.topic}`} aria={{ ariaLabelledby: `${id}-title` }}>
    <header className={exampleCss.exampleHeading}>
      <h2 id={`${id}-title`} className={css.topicTitle}>
        {() => text().title}
      </h2>
      <p className={exampleCss.claim}>
        <Prose text={() => text().claim} />
      </p>
    </header>
    {children}
    {section !== undefined && (
      <a className={css.more} href={`${readme}#${section}`}>
        {() => text().more ?? ''}
      </a>
    )}
  </section>
);

/** A short listing, shown whole, with its copy button. */
export const Code = ({ source, caption }: { source: SourceLines; caption: string }): Node => (
  <div className={css.code}>
    <SourceView source={source} caption={caption} />
  </div>
);

/** Text that is not highlighted code: a config file, as a listing. */
export const plain = (text: string): SourceLines => text.split('\n').map((content) => [{ content }]);
