import { hasSome, isNil } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { demoText } from '../../demo/demo.text';
import { DemoWithSource } from '../../demo/demo.with.source';
import guide from '../../site/guide.module.css';
import { showHead } from '../../site/page.head';
import { Pager } from '../../site/pager';
import { docHref, sitePaths } from '../../site/site.paths';
import { siteText } from '../../site/site.text';
import { DommyHeader } from '../dommy/dommy.header';
import { TopicDetails } from './docs.details';
import { DocsRail, titleOf } from './docs.rail';
import { docsText } from './docs.text';
import { docTopics } from './docs.topics';

import css from './docs.module.css';

import type { PageHead } from '../../site/head.html';
import type { PagerLink } from '../../site/pager';
import type { DocTopic } from './docs.topics';

const toPagerLink = (topic: DocTopic | undefined): Nullable<PagerLink> =>
  hasSome(topic) ? { href: docHref(topic.slug), title: () => titleOf(topic) } : null;

/** A topic's head, or the not-found one for a slug that names none. */
export const topicHead = (topic: DocTopic | undefined): PageHead =>
  isNil(topic)
    ? { title: siteText().notFound.documentTitle, description: siteText().notFound.lead }
    : {
        title: `${titleOf(topic)} | ${docsText().documentTitle}`,
        description: docsText().topics[topic.slug].lead,
        canonical: docHref(topic.slug),
      };

export const DocsPage = ({ slug }: { slug?: string }): Node => {
  const index = isNil(slug) ? 0 : docTopics.findIndex((item) => item.slug === slug);
  const topic = docTopics[index];
  const previous = docTopics[index - 1];
  const next = docTopics[index + 1];
  const first = docTopics[0];

  showHead(() => topicHead(topic));

  return (
    <>
      <DommyHeader current='docs' />
      <div className={guide.guide}>
        <DocsRail topic={topic} />
        <main id='main' className={guide.main}>
          {isNil(topic) ? (
            <header className={guide.missing}>
              <h1 className={`${guide.title} ${guide.message}`}>{() => docsText().missing.title(String(slug))}</h1>
              <p className={guide.lead}>{() => docsText().missing.lead}</p>
              {hasSome(first) && (
                <a className={guide.start} href={docHref(first.slug)}>
                  {() => docsText().missing.start}
                </a>
              )}
            </header>
          ) : (
            [
              <header className={css.heading}>
                <h1 className={guide.title}>{() => titleOf(topic)}</h1>
                <p className={guide.lead}>{() => docsText().topics[topic.slug].lead}</p>
              </header>,
              topic.Demo && (
                <section className={guide.panels} aria={{ ariaLabel: () => demoText().panelsLabel }}>
                  <DemoWithSource demo={topic.Demo} source={topic.source} caption={topic.file} />
                </section>
              ),
              <article className={css.details}>
                <TopicDetails slug={topic.slug} />
              </article>,
              <Pager previous={toPagerLink(previous)} next={toPagerLink(next)}>
                <a className={guide.next} href={sitePaths.evolution}>
                  {() => docsText().onward}
                </a>
              </Pager>,
            ]
          )}
        </main>
      </div>
    </>
  );
};
