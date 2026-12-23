import { defineRoutes, href, startRouter } from '@reely/router';

const link = document.createElement('a');
link.href = href('/messages/:id', { id: '7' }); // typed: a missing `id` does not compile
link.textContent = 'Open message 7';

const view = document.createElement('main');
document.body.append(link, view);

const routes = defineRoutes({
  '/': () => (): string => 'Inbox',
  '/messages/:id':
    ({ id }) =>
    (): string =>
      `Message ${id}`,
  '/*rest':
    ({ rest }) =>
    (): string =>
      `Nothing at /${rest}`,
});

startRouter(routes, {
  show: (page) => {
    view.replaceChildren(page());
    return view;
  },
  fail: (error) => (): string => error.message,
});
