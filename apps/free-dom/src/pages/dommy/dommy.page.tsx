import { MutationMeter } from '../../demo/mutation.meter';
import band from '../../site/band.module.css';
import { InstallLine } from '../../site/install.line';
import { showHead } from '../../site/page.head';
import { sitePaths, todoExample } from '../../site/site.paths';
import { siteText } from '../../site/site.text';
import { LikeButton } from '../docs/demos/like.button';
import { StartSnippet } from '../package/package.snippets';
import { Example } from './dommy.example';
import { dommyExamples } from './dommy.examples';
import { DommyHeader } from './dommy.header';
import { DommyNumbers } from './dommy.numbers';
import { DommyStatus } from './dommy.status';
import { dommyText } from './dommy.text';

import css from './dommy.module.css';

import type { PageHead } from '../../site/head.html';

export const dommyHead = (): PageHead => ({
  title: dommyText().documentTitle,
  description: dommyText().pitch,
  canonical: sitePaths.dommy,
});

export const DommyPage = (): Node => {
  showHead(dommyHead);

  return (
    <>
      <DommyHeader current='overview' />
      <main id='main' className={css.page}>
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
              <a className={band.primary} href={sitePaths.docs}>
                {() => siteText().openDocs}
              </a>
              <a className={band.link} href={todoExample.stackBlitz}>
                {() => dommyText().tryOnline}
              </a>
              <InstallLine name='dommy' />
              <a className={band.link} href={sitePaths.dommyApi}>
                {() => siteText().reference.link}
              </a>
            </div>
            <p className={band.builtWith}>{() => dommyText().builtWith}</p>
          </div>
        </section>
        {dommyExamples.map((example, index) => (
          <>
            <Example example={example} />
            {index === 0 && <StartSnippet name='dommy' />}
          </>
        ))}
        <DommyStatus />
        <DommyNumbers />
      </main>
    </>
  );
};
