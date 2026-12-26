import type { ReelyNode } from '@reely/dommy';

import css from './diagrams.module.css';

interface DiagramProps {
  id: string;
  title: () => string;
  /** The whole picture said in prose, for a reader who does not see it. */
  alternative: () => string;
  children?: ReelyNode;
}

/** A figure whose drawing is hidden from screen readers and told in prose instead. */
export const Diagram = ({ id, title, alternative, children }: DiagramProps): Node => (
  <figure className={css.figure} data-diagram={id}>
    <figcaption className={css.title}>{title}</figcaption>
    <p className='visually-hidden' data-alternative=''>
      {alternative}
    </p>
    <div aria={{ ariaHidden: 'true' }} data-picture=''>
      {children}
    </div>
  </figure>
);
