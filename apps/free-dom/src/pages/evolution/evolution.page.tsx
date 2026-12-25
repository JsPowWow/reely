import { hasSome, isNil } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { demoText } from '../../demo/demo.text';
import { DemoWithSource } from '../../demo/demo.with.source';
import { Localized } from '../../i18n/localized.view';
import css from '../../site/guide.module.css';
import { showHead } from '../../site/page.head';
import { Pager } from '../../site/pager';
import { revealCurrent } from '../../site/rail.reveal';
import { sitePaths, stepHref } from '../../site/site.paths';
import { siteText } from '../../site/site.text';
import { DommyHeader } from '../dommy/dommy.header';
import { evolutionSteps } from './evolution.steps';
import { evolutionText } from './evolution.text';

import type { PageHead } from '../../site/head.html';
import type { PagerLink } from '../../site/pager';
import type { EvolutionStep } from './evolution.steps';

const titleOf = (step: EvolutionStep): string => evolutionText().steps[step.slug].title;

const toPagerLink = (step: EvolutionStep | undefined): Nullable<PagerLink> =>
  hasSome(step) ? { href: stepHref(step.slug), title: () => titleOf(step) } : null;

/** The head of the step at `index`, or the not-found one where there is no step. */
export const stepHead = (index: number): PageHead => {
  const step = evolutionSteps[index];
  return isNil(step)
    ? { title: siteText().notFound.documentTitle, description: siteText().notFound.lead }
    : {
        title: `${evolutionText().step(index + 1)} ${titleOf(step)} | ${evolutionText().documentTitle}`,
        description: evolutionText().steps[step.slug].lead,
        canonical: stepHref(step.slug),
      };
};

export const EvolutionPage = ({ slug }: { slug?: string }): Node => {
  const index = isNil(slug) ? 0 : evolutionSteps.findIndex((item) => item.slug === slug);
  const step = evolutionSteps[index];
  const previous = evolutionSteps[index - 1];
  const next = evolutionSteps[index + 1];
  const trackIndex = evolutionSteps.reduce(
    (found, item, itemIndex) => (itemIndex < index && item.track === step?.track ? itemIndex : found),
    -1
  );
  const trackPrevious = evolutionSteps[trackIndex];
  const first = evolutionSteps[0];

  showHead(() => stepHead(index));

  return (
    <>
      <DommyHeader current='evolution' />
      <div className={css.guide}>
        {revealCurrent(
          <nav className={css.rail} aria={{ ariaLabel: () => evolutionText().railLabel }}>
            <a className={css.home} href={sitePaths.evolution}>
              {() => evolutionText().home}
            </a>
            <ol className={css.steps}>
              {evolutionSteps.map((item, itemIndex) => (
                <li>
                  <a
                    className={css.stepLink}
                    href={stepHref(item.slug)}
                    aria={itemIndex === index ? { ariaCurrent: 'step' } : {}}
                  >
                    <span className={css.stepNumber}>{itemIndex + 1}</span>
                    <span className={css.stepTitle}>{() => titleOf(item)}</span>
                  </a>
                </li>
              ))}
            </ol>
            <p className={css.keys}>
              <Localized view={() => evolutionText().Keys} />
            </p>
          </nav>
        )}
        <main id='main' className={css.main}>
          {isNil(step) ? (
            <header className={css.missing}>
              <h1 className={css.title}>{() => evolutionText().missing.title(String(slug))}</h1>
              <p className={css.lead}>{() => evolutionText().missing.lead}</p>
              {hasSome(first) && (
                <a className={css.start} href={stepHref(first.slug)}>
                  {() => evolutionText().missing.start}
                </a>
              )}
            </header>
          ) : (
            [
              <header className={css.heading}>
                <span className={css.bigNumber} aria={{ ariaHidden: 'true' }}>
                  {index + 1}
                </span>
                <h1 className={css.title}>
                  <span className='visually-hidden'>{() => `${evolutionText().step(index + 1)} `}</span>
                  {() => titleOf(step)}
                </h1>
                <p className={css.lead}>{() => evolutionText().steps[step.slug].lead}</p>
              </header>,
              <section className={css.panels} aria={{ ariaLabel: () => demoText().panelsLabel }}>
                <DemoWithSource
                  demo={step.Demo}
                  source={step.source}
                  caption={() =>
                    hasSome(trackPrevious)
                      ? evolutionText().caption.changed(trackIndex + 1)
                      : evolutionText().caption.fresh
                  }
                  previous={trackPrevious?.source}
                />
              </section>,
              <Pager previous={toPagerLink(previous)} next={toPagerLink(next)}>
                <section className={css.ending} aria={{ ariaLabelledby: 'ending-title' }}>
                  <h2 id='ending-title'>{() => evolutionText().ending.title}</h2>
                  <p>
                    <Localized view={() => evolutionText().ending.Text} />
                  </p>
                  <a href={sitePaths.docs}>{() => evolutionText().ending.docs}</a>
                </section>
              </Pager>,
            ]
          )}
        </main>
      </div>
    </>
  );
};
