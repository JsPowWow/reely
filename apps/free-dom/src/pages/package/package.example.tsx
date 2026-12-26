import type { ReelyNode } from '@reely/dommy';

import { DemoWithSource } from '../../demo/demo.with.source';
import exampleCss from '../../site/example.module.css';
import guide from '../../site/guide.module.css';
import { packageText } from './package.text';

import type { PackageExample } from './package.examples';

interface ExampleProps {
  example: PackageExample;
  /** `h3` where a heading of the page already stands over the examples. */
  Heading?: 'h2' | 'h3';
  children?: ReelyNode;
}

/** The demo of an example beside the module that renders it. */
export const ExamplePanels = ({ example }: { example: PackageExample }): Node => (
  <div className={`${guide.panels} ${exampleCss.panels}`}>
    <DemoWithSource demo={example.Demo} source={example.source} caption={example.file} />
  </div>
);

/** A live example: what it proves, then the demo beside the module that renders it. */
export const Example = ({ example, Heading = 'h2', children }: ExampleProps): Node => (
  <section className={`${exampleCss.example} ${exampleCss.demoFirst}`} aria={{ ariaLabelledby: `${example.id}-title` }}>
    <header className={exampleCss.exampleHeading}>
      <Heading id={`${example.id}-title`} className={exampleCss.exampleTitle}>
        {() => packageText().examples[example.id].title}
      </Heading>
      <p className={exampleCss.claim}>{() => packageText().examples[example.id].claim}</p>
      {children}
    </header>
    <ExamplePanels example={example} />
  </section>
);
