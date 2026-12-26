import { Await, mount } from '@reely/dommy';
import { defineRoutes, Router } from '@reely/dommy/router';
import type { Routes } from '@reely/dommy/router';
import { noop } from '@reely/utils';

import { routes } from './routing.anchor';

const paid = ['Paid', 'Sent'];

describe('a link to an anchor in loaded data', () => {
  const scrolledTo: string[] = [];
  let dispose: VoidFunction = noop;

  const open = (shown: Routes): void => {
    history.replaceState(null, '', '/orders/7#history');
    dispose = mount(document.body, () => <Router routes={shown} catch={(error) => <p>{error.message}</p>} />);
  };

  beforeEach(() => {
    vi.stubGlobal('fetch', () => Promise.resolve(new Response(JSON.stringify(paid))));
    Element.prototype.scrollIntoView = function (this: Element): void {
      scrolledTo.push(this.id);
    };
  });

  afterEach(() => {
    dispose();
    scrolledTo.length = 0;
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    vi.unstubAllGlobals();
    history.replaceState(null, '', '/');
  });

  it('is scrolled to and focused when the route loads the data', async () => {
    open(routes);

    await vi.waitFor(() => expect(scrolledTo).toEqual(['history']));
    expect(document.activeElement?.id).toBe('history');
  });

  it('is not reached when the page loads the data after it is shown', async () => {
    open(
      defineRoutes({
        '/orders/:id': () => (): Node => (
          <Await
            promise={() => Promise.resolve(paid)}
            fallback={() => <p>Loading</p>}
            catch={(error) => <p>{error.message}</p>}
          >
            {() => <h2 id='history'>History</h2>}
          </Await>
        ),
      })
    );

    await vi.waitFor(() => expect(document.querySelector('#history')).not.toBeNull());
    expect(scrolledTo).toEqual([]);
  });
});
