import { expect, test, vi } from 'vitest';

import { defineRoutes, memoryHistory, startRouter } from '@reely/router';

const routes = defineRoutes({
  '/': () => (): string => 'Inbox',
  '/messages/:id':
    ({ id }) =>
    (): string =>
      `Message ${id}`,
});

test('a route answers an address, with no browser', async () => {
  const page = await routes('/messages/7');

  expect(page?.()).toBe('Message 7');
});

test('a move shows the next page', async () => {
  const history = memoryHistory('/');
  const shown: string[] = [];
  const router = startRouter(routes, {
    history,
    show: (page) => {
      shown.push(page());
      return [];
    },
    fail: (error) => (): string => error.message,
  });

  history.navigate('/messages/7');

  await vi.waitFor(() => expect(shown.at(-1)).toBe('Message 7'));
  router.stop();
});
