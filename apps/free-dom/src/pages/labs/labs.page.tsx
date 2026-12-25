import { Localized } from '../../i18n/localized.view';
import guide from '../../site/guide.module.css';
import { showHead } from '../../site/page.head';
import { SiteHeader } from '../../site/site.header';
import { sitePaths } from '../../site/site.paths';
import { labExamples } from './labs.examples';
import { labsText } from './labs.text';

import docs from '../docs/docs.module.css';
import css from './labs.module.css';

import type { PageHead } from '../../site/head.html';
import type { LabId } from './labs.text';

const labs: readonly LabId[] = ['dml', 'signals-graph', 'signal-cores'];

export const labsHead = (): PageHead => ({
  title: labsText().documentTitle,
  description: labsText().lead,
  canonical: sitePaths.labs,
});

export const LabsPage = (): Node => {
  const examples = labExamples();
  showHead(labsHead);

  return (
    <>
      <SiteHeader current='labs' />
      <main id='main' className={css.labs}>
        <header>
          <h1 className={guide.title}>{() => labsText().title}</h1>
          <p className={guide.lead}>{() => labsText().lead}</p>
        </header>
        {labs.map((lab) => (
          <section className={css.lab} aria={{ ariaLabelledby: lab }}>
            <h2 id={lab} className={css.labTitle}>
              {() => labsText().labs[lab].title}
            </h2>
            <div className={docs.details}>
              <Localized view={() => labsText().labs[lab].Body} props={examples} />
            </div>
          </section>
        ))}
      </main>
    </>
  );
};
