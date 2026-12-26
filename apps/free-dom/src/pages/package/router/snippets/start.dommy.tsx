import { mount } from '@reely/dommy';
import { defineRoutes, href, Router } from '@reely/dommy/router';

const paths = {
  home: '/',
  message: '/messages/:id',
  unknown: '/*rest',
} as const;

const routes = defineRoutes({
  [paths.home]: () => (): Node => <h1>Inbox</h1>,
  [paths.message]:
    ({ id }) =>
    (): Node => <h1>Message {id}</h1>,
  [paths.unknown]:
    ({ rest }) =>
    (): Node => <h1>Nothing at /{rest}</h1>,
});

mount(document.body, () => (
  <>
    <nav>
      <a href={paths.home}>Inbox</a> <a href={href(paths.message, { id: '7' })}>Open message 7</a>
    </nav>
    <main>
      <Router routes={routes} catch={(error): Node => <p role='alert'>{error.message}</p>} />
    </main>
  </>
));
