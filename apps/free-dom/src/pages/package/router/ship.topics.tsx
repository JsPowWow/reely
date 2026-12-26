import { Prose } from '../../../site/prose';
import { SharedPaths } from './diagrams/shared.paths';
import { pathsSource, serverSource, testSource } from './router.snippets';
import { routerText } from './router.text';
import { Code, plain, Topic } from './router.topic';

import css from './router.page.module.css';

const serverNotes = ['api', 'methods', 'throws', 'browser', 'skipLib'] as const;

const netlify = plain('[[redirects]]\n  from = "/*"\n  to = "/index.html"\n  status = 200');
const nginx = plain('location / {\n  try_files $uri $uri/ /index.html;\n}');

/** Around the app: the server that shares its paths, the deploy and the tests. */
export const ShipTopics = (): Node => (
  <>
    <Topic id='server' text={() => routerText().server} section='on-a-server'>
      <SharedPaths />
      <Code source={pathsSource} caption='paths.ts' />
      <Code source={serverSource} caption='server.ts' />
      <ul className={css.notes}>
        {serverNotes.map((note) => (
          <li>
            <Prose text={() => routerText().server[note]} />
          </li>
        ))}
      </ul>
    </Topic>
    <Topic id='deploy' text={() => routerText().deploy} section='deploying'>
      <div className={css.pair}>
        <Code source={netlify} caption='netlify.toml' />
        <Code source={nginx} caption='nginx.conf' />
      </div>
      <p className={css.note}>
        <Prose text={() => routerText().deploy.any} />
      </p>
    </Topic>
    <Topic id='tests' text={() => routerText().tests} section='testing'>
      <Code source={testSource} caption='routes.spec.ts' />
    </Topic>
  </>
);
