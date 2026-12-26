import type { ReelyNode } from '@reely/dommy';

import { Prose } from '../../../site/prose';
import { Example } from '../package.example';
import { Contents, IntroTopics } from './intro.topics';
import { PatternTopics } from './pattern.topics';
import { RecipeTopics } from './recipe.topics';
import { routerText } from './router.text';
import { BackToContents, Topic } from './router.topic';
import { ShipTopics } from './ship.topics';

import css from './router.page.module.css';

import type { PackageExample } from '../package.examples';

/** The router's page: how to start, then every topic briefly, then its live demos. */
export const RouterGuide = ({
  examples,
  children,
}: {
  examples: readonly PackageExample[];
  children?: ReelyNode;
}): Node => (
  <>
    <Contents />
    <IntroTopics />
    <PatternTopics />
    <RecipeTopics />
    <ShipTopics />
    <div id='demos'>
      <Topic id='demos-intro' text={() => routerText().demos} back={false} />
      {examples.map((example) => (
        <Example example={example} Heading='h3'>
          <p className={css.note} data-new-tab=''>
            <Prose text={() => routerText().demos.newTab} />
          </p>
        </Example>
      ))}
      <div className={css.backRow}>
        <BackToContents />
      </div>
    </div>
    {children}
    <div className={css.backRow}>
      <BackToContents />
    </div>
  </>
);
