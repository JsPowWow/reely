import { DemoWithSource } from '../../demo/demo.with.source';
import exampleCss from '../../site/example.module.css';
import guide from '../../site/guide.module.css';
import { dommyText } from './dommy.text';

import type { DommyExample } from './dommy.examples';

/** One claim of the dommy page: its words, then the live module that proves it. */
export const Example = ({ example }: { example: DommyExample }): Node => (
  <section id={example.id} className={exampleCss.example} aria={{ ariaLabelledby: `${example.id}-title` }}>
    <header className={exampleCss.exampleHeading}>
      <h2 id={`${example.id}-title`} className={exampleCss.exampleTitle}>
        {() => dommyText().examples[example.id].title}
      </h2>
      <p className={exampleCss.claim}>{() => dommyText().examples[example.id].claim}</p>
    </header>
    <div className={`${guide.panels} ${exampleCss.panels}`}>
      <DemoWithSource demo={example.Demo} source={example.source} caption={example.file} />
    </div>
  </section>
);
