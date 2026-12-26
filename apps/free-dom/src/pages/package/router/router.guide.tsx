import { Example } from '../package.example';
import { Contents, IntroTopics } from './intro.topics';
import { PatternTopics } from './pattern.topics';
import { RecipeTopics } from './recipe.topics';
import { routerText } from './router.text';
import { Topic } from './router.topic';
import { ShipTopics } from './ship.topics';

import type { PackageExample } from '../package.examples';

/** The router's page: how to start, then every topic briefly, then its live demos. */
export const RouterGuide = ({ examples }: { examples: readonly PackageExample[] }): Node => (
  <>
    <Contents />
    <IntroTopics />
    <PatternTopics />
    <RecipeTopics />
    <ShipTopics />
    <div id='demos'>
      <Topic id='demos-intro' text={() => routerText().demos} />
      {examples.map((example) => (
        <Example example={example} Heading='h3' />
      ))}
    </div>
  </>
);
