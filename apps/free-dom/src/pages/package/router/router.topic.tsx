import type { ReelyNode } from '@reely/dommy';

import { SourceView } from '../../../demo/source.view';
import exampleCss from '../../../site/example.module.css';
import { Prose } from '../../../site/prose';
import { routerText } from './router.text';

import css from './router.page.module.css';

import type { SourceLines } from '../../../highlight/source.types';

const readme = 'https://github.com/JsPowWow/reely/tree/main/packages/router';

interface TopicProps {
  id: string;
  text: () => { title: string; claim: string; more?: string };
  /** The README section where the depth lives, by its GitHub anchor. */
  section?: string;
  /** Off where the section goes on past this block, which then leads back itself. */
  back?: boolean;
  children?: ReelyNode;
}

/** One topic of the page: what it is in a few lines, its picture or code, and the way into the README. */
export const Topic = ({ id, text, section, back = true, children }: TopicProps): Node => (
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
    {back && <BackToContents />}
  </section>
);

/** The way from the end of a section back to the list of them. */
export const BackToContents = (): Node => (
  <a className={css.back} href='#contents'>
    {() => routerText().contents.back}
  </a>
);

interface CodeProps {
  source: SourceLines;
  caption: string;
  /** Off for a program to paste, which is read whole. */
  fold?: boolean;
}

/** A listing with its copy button; a long one is folded to its focus region. */
export const Code = ({ source, caption, fold = true }: CodeProps): Node => (
  <div className={css.code}>
    <SourceView source={source} caption={caption} fold={fold} />
  </div>
);

/** Text that is not highlighted code: a config file, as a listing. */
export const plain = (text: string): SourceLines => text.split('\n').map((content) => [{ content }]);
