import { effect } from '@reely/dommy';

import { DemoWithSource } from '../../demo/demo.with.source';
import { MutationMeter } from '../../demo/mutation.meter';
import band from '../../site/band.module.css';
import exampleCss from '../../site/example.module.css';
import { InstallLine } from '../../site/install.line';
import { sitePaths } from '../../site/site.paths';
import { siteText } from '../../site/site.text';
import { LikeButton } from '../docs/demos/like.button';
import { DommyCompare } from './dommy.compare';
import { dommyExamples } from './dommy.examples';
import { DommyHeader } from './dommy.header';
import { DommyNumbers } from './dommy.numbers';
import { dommyText } from './dommy.text';

import css from './dommy.module.css';

import type { DommyExample } from './dommy.examples';

const Example = ({ example }: { example: DommyExample }): Node => (
  <section id={example.id} className={exampleCss.example} aria={{ ariaLabelledby: `${example.id}-title` }}>
    <header className={exampleCss.exampleHeading}>
      <h2 id={`${example.id}-title`} className={exampleCss.exampleTitle}>
        {() => dommyText().examples[example.id].title}
      </h2>
      <p className={exampleCss.claim}>{() => dommyText().examples[example.id].claim}</p>
    </header>
    <div className={exampleCss.panels}>
      <DemoWithSource demo={example.Demo} source={example.source} caption={example.file} />
    </div>
  </section>
);

export const DommyPage = (): Node => {
  effect(() => {
    document.title = dommyText().documentTitle;
  });

  return (
    <>
      <DommyHeader current='overview' />
      <main className={css.page}>
        <section className={`${band.start} ${band.startTop} ${band.split}`} aria={{ ariaLabelledby: 'start-title' }}>
          <div className={band.startCopy}>
            <h1 id='start-title' className={band.title}>
              {() => dommyText().title}
            </h1>
            <p className={band.pitch}>{() => dommyText().pitch}</p>
          </div>
          <div className={`${band.aside} ${css.startDemo}`}>
            <MutationMeter>
              <LikeButton />
            </MutationMeter>
          </div>
          <div className={band.startCopy}>
            <div className={band.actions}>
              <a className={css.primary} href={sitePaths.docs}>
                {() => siteText().openDocs}
              </a>
              <InstallLine name='dommy' />
              <a className={band.link} href={sitePaths.dommyApi}>
                {() => siteText().reference.link}
              </a>
              <a className={band.link} href='#compare'>
                {() => dommyText().compare.link}
              </a>
            </div>
            <p className={band.builtWith}>{() => dommyText().builtWith}</p>
          </div>
        </section>
        {dommyExamples.map((example) => (
          <Example example={example} />
        ))}
        <DommyCompare />
        <DommyNumbers />
      </main>
    </>
  );
};
