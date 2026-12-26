import { Prose } from '../../../site/prose';
import {
  catchSource,
  failSource,
  guardSource,
  layoutSource,
  lazySource,
  linksSource,
  reportsSource,
} from './recipe.snippets';
import { routerText } from './router.text';
import { Code, Topic } from './router.topic';

import css from './router.page.module.css';

/** Moving from code, loading, failing and layouts: each a short listing. */
export const RecipeTopics = (): Node => (
  <>
    <Topic id='moves' text={() => routerText().moves} section='links-and-moves'>
      <Code source={linksSource} caption='links.ts' />
      <Code source={guardSource} caption='guard.ts' />
    </Topic>
    <Topic id='loading' text={() => routerText().loading} section='the-path-shown-and-the-page-loading'>
      <Code source={lazySource} caption='lazy.ts' />
      <Code source={reportsSource} caption='reports.page.ts' />
      <h3 className={css.subtitle}>
        <Prose text={() => routerText().errors.title} />
      </h3>
      <p className={css.note}>
        <Prose text={() => routerText().errors.claim} />
      </p>
      <div className={css.pair}>
        <Code source={failSource} caption='fail.ts' />
        <Code source={catchSource} caption='catch.tsx' />
      </div>
    </Topic>
    <Topic id='layouts' text={() => routerText().layouts} section='layouts'>
      <Code source={layoutSource} caption='layout.tsx' />
    </Topic>
  </>
);
