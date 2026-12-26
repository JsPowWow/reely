import { media } from '@reely/dommy-kit';
import { isNil } from '@reely/utils';

import { Localized } from '../../i18n/localized.view';
import guide from '../../site/guide.module.css';
import { revealCurrent } from '../../site/rail.reveal';
import { docHref, sitePaths } from '../../site/site.paths';
import { narrowQuery } from './docs.narrow';
import { docsText } from './docs.text';
import { docGroups, docTopics } from './docs.topics';

import css from './docs.module.css';

import type { DocTopic } from './docs.topics';

export const titleOf = (topic: DocTopic): string => docsText().topics[topic.slug].title;

const foldLabel = (topic?: DocTopic): string => {
  const all = docsText().allTopics(docTopics.length);
  return isNil(topic) ? all : `${all} · ${titleOf(topic)}`;
};

/**
 * The docs topics by group, `topic` marked; on a phone or a tablet held upright they wait in a disclosure, so the
 * page has the screen.
 */
export const DocsRail = ({ topic }: { topic?: DocTopic }): Node => {
  const narrow = media(narrowQuery);
  return revealCurrent(
    <nav className={guide.rail} aria={{ ariaLabel: () => docsText().railLabel }}>
      <details className={css.fold} open={() => !narrow.value} data-closed-narrow={narrowQuery}>
        <summary className={css.foldToggle}>{() => foldLabel(topic)}</summary>
        <a className={guide.home} href={sitePaths.docs}>
          {() => docsText().home}
        </a>
        {docGroups.map((group) => (
          <section className={css.group} aria={{ ariaLabel: () => docsText().groups[group] }}>
            <h2 className={css.groupName}>{() => docsText().groups[group]}</h2>
            <ul className={css.topics}>
              {docTopics
                .filter((item) => item.group === group)
                .map((item) => (
                  <li>
                    <a
                      className={css.topicLink}
                      href={docHref(item.slug)}
                      aria={item === topic ? { ariaCurrent: 'page' } : {}}
                    >
                      {() => titleOf(item)}
                    </a>
                  </li>
                ))}
              {group === 'deeper' && (
                <li>
                  <a className={css.topicLink} href={sitePaths.memory}>
                    {() => `${docsText().memory} →`}
                  </a>
                </li>
              )}
            </ul>
          </section>
        ))}
        <p className={guide.keys}>
          <Localized view={() => docsText().Keys} />
        </p>
      </details>
    </nav>
  );
};
