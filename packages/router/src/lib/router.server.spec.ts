// @vitest-environment node
import { memoryHistory } from './router.memory';
import { navigate } from './router.navigate';
import { defineRoutes } from './router.routes';
import { startRouter } from './router.start';

const settle = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

describe('a router with no DOM, as in Node', () => {
  const routes = defineRoutes({ '/': () => 'home', '/users/:id': ({ id }) => `user ${id}` });

  const start = (at: string) => {
    const history = memoryHistory(at);
    const shown: string[] = [];
    const router = startRouter(routes, {
      history,
      show: (page) => {
        shown.push(page);
        return [];
      },
      fail: (error) => error.message,
    });
    return { router, shown };
  };

  it('runs without the DOM', () => {
    expect([typeof window, typeof document, typeof Node]).toEqual(['undefined', 'undefined', 'undefined']);
  });

  it('shows a page at the start and after each move of a `memoryHistory`', async () => {
    const { router, shown } = start('/');
    await settle();

    router.navigate('/users/7');
    await settle();

    expect(shown).toEqual(['home', 'user 7']);
    expect(router.path()).toBe('/users/7');
  });

  it('starts at the path of an address that looks like a host', async () => {
    const { shown } = start('//');
    await settle();

    expect(shown).toEqual(['home']);
  });

  it('needs a browser to `navigate`', () => {
    expect(() => navigate('/users/7')).toThrow(ReferenceError);
  });
});
