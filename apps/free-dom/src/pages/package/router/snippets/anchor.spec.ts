import { startRouter } from '@reely/router';
import { noop } from '@reely/utils';

import { routes } from './anchor';

describe('the route of a page with an anchor in loaded data', () => {
  let stop: VoidFunction = noop;

  afterEach(() => {
    stop();
    document.body.replaceChildren();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    vi.unstubAllGlobals();
    history.replaceState(null, '', '/');
  });

  it('has the place in the page it shows, so the router scrolls to it', async () => {
    const scrolledTo: string[] = [];
    Element.prototype.scrollIntoView = function (this: Element): void {
      scrolledTo.push(this.id);
    };
    vi.stubGlobal('fetch', () => Promise.resolve(new Response('["Paid"]')));
    history.replaceState(null, '', '/orders/7#history');

    stop = startRouter(routes, {
      show: (page) => {
        document.body.replaceChildren(page());
        return document.body;
      },
      fail: (error) => (): Node => document.createTextNode(error.message),
    }).stop;

    await vi.waitFor(() => expect(scrolledTo).toEqual(['history']));
  });
});
