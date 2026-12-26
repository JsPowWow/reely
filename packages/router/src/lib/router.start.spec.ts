import { effect, onCleanup, withOwner } from '@reely/signals';

import { currentPath, currentQuery, pageLoading } from './router.current';
import { followLinks } from './router.links';
import { memoryHistory } from './router.memory';
import { navigate } from './router.navigate';
import { defineRoutes } from './router.routes';
import { startRouter } from './router.start';

import type { Shown } from '../index';
import type { RouterHistory } from './router.history';
import type { Router, RouterOptions } from './router.start';
import type { Routes } from './router.types';

type Page = () => Node;

const settle = (): Promise<void> => new Promise((done) => setTimeout(done, 0));

const element = (tag: string, attributes: Record<string, string>, ...children: (Node | string)[]): HTMLElement => {
  const created = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    created.setAttribute(name, value);
  }
  created.append(...children);
  return created;
};

/** A page with a heading, a place to link to, and links to the other pages. */
const pageNamed =
  (name: string): Page =>
  () =>
    element(
      'section',
      {},
      element('h1', {}, name),
      element('a', { href: '/cart' }, 'Cart'),
      element('a', { href: '/orders/7' }, 'Order 7'),
      element('a', { href: '/orders/7#delivery' }, 'Delivery of order 7'),
      element('a', { href: '#reviews' }, 'Reviews'),
      element('a', { href: '#' }, 'Top'),
      element('p', { id: 'delivery' }, 'Delivery')
    );

const shop = defineRoutes({
  '/': () => pageNamed('Shop'),
  '/cart': () => pageNamed('Cart'),
  '/orders/:id': ({ id }) => pageNamed(`Order ${id}`),
});

const heading = (): string | null | undefined => document.querySelector('h1')?.textContent;

const alert = (): string | null | undefined => document.querySelector('[role="alert"]')?.textContent;

/** Clicks a link as a reader would; returns whether a router took the click over. */
const clickLink = (text: string, init: MouseEventInit = {}): boolean => {
  const link = Array.from(document.querySelectorAll('a')).find((each) => each.textContent === text);
  const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...init });
  let taken = false;
  // past the router, the click is stopped, since jsdom cannot load another document
  window.addEventListener(
    'click',
    (event) => {
      taken = event.defaultPrevented;
      event.preventDefault();
    },
    { once: true }
  );
  link?.dispatchEvent(click);
  return taken;
};

describe('startRouter', () => {
  let router: Router | undefined;
  const outlet = document.createElement('main');
  const scrollTo = vi.fn();

  const start = async (routes: Routes<Page> = shop, at = '/', state: unknown = null): Promise<Router> => {
    history.replaceState(state, '', at);
    document.body.replaceChildren(outlet);
    router = startRouter(routes, {
      show: (page) => {
        outlet.replaceChildren(page());
        return outlet;
      },
      fail: (error) => () => element('p', { role: 'alert' }, error.message),
    });
    await settle();
    return router;
  };

  beforeEach(() => {
    window.scrollTo = scrollTo;
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    router?.stop();
    router = undefined;
    vi.useRealTimers();
    scrollTo.mockReset();
    vi.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });

  it('names what `show` returns, for an app that writes its own', () => {
    expectTypeOf<RouterOptions<Page>['show']>().returns.toEqualTypeOf<Shown>();
  });

  it('shows the page of the location it starts at', async () => {
    await start(shop, '/orders/42');

    expect(heading()).toBe('Order 42');
  });

  it('follows a link to its page without loading the document', async () => {
    await start();

    const taken = clickLink('Cart');
    await settle();

    expect(taken).toBe(true);
    expect(location.pathname).toBe('/cart');
    expect(heading()).toBe('Cart');
    expect(document.querySelectorAll('section')).toHaveLength(1);
  });

  it('leaves to the browser the clicks that open elsewhere, a link marked `rel="external"`, and a link to a place on the page, `#` too', async () => {
    await start();
    const cart = document.querySelector('a[href="/cart"]');

    const withModifier = clickLink('Cart', { ctrlKey: true });
    const middleButton = clickLink('Cart', { button: 1 });
    cart?.setAttribute('target', '_blank');
    const inNewTab = clickLink('Cart');
    cart?.removeAttribute('target');
    cart?.setAttribute('download', '');
    const download = clickLink('Cart');
    cart?.removeAttribute('download');
    cart?.setAttribute('rel', 'external noopener');
    const external = clickLink('Cart');
    cart?.removeAttribute('rel');
    cart?.setAttribute('href', 'https://example.com/cart');
    const elsewhere = clickLink('Cart');
    const placeOnPage = clickLink('Reviews');
    const top = clickLink('Top');

    expect([withModifier, middleButton, inNewTab, download, external, elsewhere, placeOnPage, top]).toEqual([
      false,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
    ]);
    expect(heading()).toBe('Shop');
  });

  it('follows a link inside a shadow root, and leaves an SVG link to the browser', async () => {
    await start();
    const host = element('div', {});
    host.attachShadow({ mode: 'open' }).append(element('a', { href: '/cart' }, 'Cart'));
    const drawing = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const svgLink = document.createElementNS('http://www.w3.org/2000/svg', 'a');
    svgLink.setAttribute('href', '/orders/7');
    drawing.append(svgLink);
    document.body.append(host, drawing);
    const click = (): MouseEvent =>
      new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, button: 0 });

    const inSvg = click();
    svgLink.dispatchEvent(inSvg);
    const inShadow = click();
    host.shadowRoot?.querySelector('a')?.dispatchEvent(inShadow);
    await settle();

    expect([inSvg.defaultPrevented, inShadow.defaultPrevented]).toEqual([false, true]);
    expect(heading()).toBe('Cart');
  });

  it('follows a link around a shadow host clicked inside its shadow root', async () => {
    await start();
    const icon = element('span', {});
    icon.attachShadow({ mode: 'open' }).append(element('b', {}, '→'));
    document.body.append(element('a', { href: '/cart' }, icon, 'Cart'));
    const click = new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, button: 0 });

    icon.shadowRoot?.querySelector('b')?.dispatchEvent(click);
    await settle();

    expect(click.defaultPrevented).toBe(true);
    expect(heading()).toBe('Cart');
  });

  it('starts a new page at the top, its heading focused for a screen reader', async () => {
    await start();

    clickLink('Cart');
    await settle();

    expect(scrollTo).toHaveBeenCalledWith(0, 0);
    expect(document.activeElement).toBe(document.querySelector('h1'));
  });

  it('opens a page at the place its link names', async () => {
    await start();

    clickLink('Delivery of order 7');
    await settle();
    const place = document.getElementById('delivery');

    expect(heading()).toBe('Order 7');
    expect(place?.scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(place);
  });

  describe('a place on a page whose fonts are still on their way', () => {
    let fonts: PromiseWithResolvers<void>;
    let status: 'loading' | 'loaded';
    const arrive = async (): Promise<void> => {
      fonts.resolve();
      await settle();
    };
    const openDelivery = async (): Promise<void> => {
      await start();
      clickLink('Delivery of order 7');
      await settle();
    };
    const scrolls = (): number => vi.mocked(Element.prototype.scrollIntoView).mock.calls.length;

    beforeEach(() => {
      fonts = Promise.withResolvers<void>();
      status = 'loading';
      Object.defineProperty(document, 'fonts', {
        configurable: true,
        value: {
          get status() {
            return status;
          },
          ready: fonts.promise,
        },
      });
    });

    afterEach(() => {
      Reflect.deleteProperty(document, 'fonts');
    });

    it('is not scrolled to before they are in, and then once', async () => {
      await openDelivery();
      expect(scrolls()).toBe(0);

      await arrive();

      expect(scrolls()).toBe(1);
      expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts[0]).toBe(document.getElementById('delivery'));
    });

    it('is scrolled to at once when none is on its way', async () => {
      status = 'loaded';

      await openDelivery();
      await arrive();

      expect(scrolls()).toBe(1);
    });

    it('waits three seconds for them at most, and is not scrolled to again when they come', async () => {
      await start();
      vi.useFakeTimers();
      clickLink('Delivery of order 7');
      await vi.advanceTimersByTimeAsync(2900);
      expect(scrolls()).toBe(0);

      await vi.advanceTimersByTimeAsync(200);
      expect(scrolls()).toBe(1);

      fonts.resolve();
      await vi.advanceTimersByTimeAsync(0);
      expect(scrolls()).toBe(1);
    });

    it.each(['wheel', 'pointerdown', 'keydown'])('is left for a reader who has moved meanwhile: %s', async (type) => {
      await openDelivery();

      document.body.dispatchEvent(new Event(type, { bubbles: true }));
      await arrive();

      expect(scrolls()).toBe(0);
    });

    it('is forgotten on the next move', async () => {
      await openDelivery();

      navigate('/cart');
      await settle();
      await arrive();

      expect(scrolls()).toBe(0);
    });

    it('is forgotten once the router stops', async () => {
      await openDelivery();

      router?.stop();
      await arrive();

      expect(scrolls()).toBe(0);
    });
  });

  describe('a page the reader could read before the router started', () => {
    const startMoved = async (at: string, readerMoved: boolean, state: unknown = null): Promise<void> => {
      history.replaceState(state, '', at);
      document.body.replaceChildren(outlet);
      router = startRouter(shop, {
        readerMoved: () => readerMoved,
        show: (page) => {
          outlet.replaceChildren(page());
          return outlet;
        },
        fail: (error) => () => element('p', { role: 'alert' }, error.message),
      });
      await settle();
    };

    it('leaves a reader who has moved where they are, and focuses the place all the same', async () => {
      await startMoved('/orders/7#delivery', true);

      const place = document.getElementById('delivery');
      expect(place?.scrollIntoView).not.toHaveBeenCalled();
      expect(scrollTo).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(place);
    });

    it('does not bring a reader who has moved back to where a reload had left them', async () => {
      await startMoved('/orders/7', true, { reelyScroll: 310 });

      expect(scrollTo).not.toHaveBeenCalled();
    });

    it('takes a reader who has not moved to the place', async () => {
      await startMoved('/orders/7#delivery', false);

      expect(document.getElementById('delivery')?.scrollIntoView).toHaveBeenCalled();
    });

    it('is asked about the first page only: a later move scrolls as usual', async () => {
      await startMoved('/', true);

      clickLink('Delivery of order 7');
      await settle();

      expect(document.getElementById('delivery')?.scrollIntoView).toHaveBeenCalled();
    });
  });

  it('goes back to the last page where the reader had scrolled it', async () => {
    await start(shop, '/orders/7');
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(640);
    clickLink('Cart');
    await settle();
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0);

    history.back();
    await vi.waitFor(() => expect(heading()).toBe('Order 7'));

    expect(scrollTo).toHaveBeenLastCalledWith(0, 640);
  });

  it('comes back to where the reader had scrolled a page they left by going back', async () => {
    await start(shop, '/orders/7');
    clickLink('Cart');
    await settle();
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(220);
    window.dispatchEvent(new Event('scroll'));
    await new Promise((done) => setTimeout(done, 150));

    history.back();
    await vi.waitFor(() => expect(heading()).toBe('Order 7'));
    history.forward();
    await vi.waitFor(() => expect(heading()).toBe('Cart'));

    expect(scrollTo).toHaveBeenLastCalledWith(0, 220);
  });

  it.each([
    ['above the window, the first link or text in view takes the focus, so Tab goes on from there', 640, 'Delivery'],
    ['in the window, the heading takes it', 0, 'Order 7'],
  ])('on the way back to a scrolled page with its heading %s', async (_, scrolled, focused) => {
    // where each element stands in the document; jsdom lays nothing out
    const tops: Record<string, number> = { H1: 100, A: 150, P: 700 };
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const top = (tops[this.tagName] ?? 0) - window.scrollY;
      return new DOMRect(0, top, 100, tops[this.tagName] ? 20 : 0);
    });
    scrollTo.mockImplementation((_x: number, y: number) => {
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(y);
    });
    await start(shop, '/orders/7');
    window.scrollTo(0, scrolled);
    clickLink('Cart');
    await settle();

    history.back();
    await vi.waitFor(() => expect(heading()).toBe('Order 7'));

    expect(document.activeElement?.textContent).toBe(focused);
  });

  it('leaves a link in the Tab order when it takes the focus on the way back', async () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const link = this.textContent === 'Cart' && this.tagName === 'A';
      return new DOMRect(0, link ? 20 : -100, 100, 20);
    });
    await start(shop, '/orders/7');
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(640);
    clickLink('Order 7');
    clickLink('Cart');
    await settle();

    history.back();
    await vi.waitFor(() => expect(heading()).toBe('Order 7'));

    expect(document.activeElement?.textContent).toBe('Cart');
    expect(document.activeElement?.hasAttribute('tabindex')).toBe(false);
  });

  it('keeps a scroll for a page only once that page was shown', async () => {
    let cartLoads = 0;
    const slowCart = Promise.withResolvers<Page>();
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => (cartLoads++ === 0 ? slowCart.promise : pageNamed('Cart')),
        '/orders/:id': ({ id }) => pageNamed(`Order ${id}`),
      })
    );
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(500);

    clickLink('Cart');
    navigate('/orders/7');
    await settle();
    history.back();
    await vi.waitFor(() => expect(heading()).toBe('Cart'));

    expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
  });

  it('leaves a history state the app stored as it is, and skips a scroll save the browser refuses', async () => {
    await start(shop, '/cart', ['draft']);
    vi.useFakeTimers();
    window.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(150);
    const stored: unknown = history.state;
    history.replaceState(null, '', '/cart');
    // Safari past 100 calls in 30 seconds
    vi.spyOn(history, 'replaceState').mockImplementation(() => {
      throw new DOMException('Too many calls to the history API', 'SecurityError');
    });

    window.dispatchEvent(new Event('scroll'));

    expect(stored).toEqual(['draft']);
    expect(() => vi.advanceTimersByTime(150)).not.toThrow();
  });

  it('opens a reloaded page where the reader had scrolled it', async () => {
    await start(shop, '/orders/7', { reelyScroll: 310 });

    expect(scrollTo).toHaveBeenCalledWith(0, 310);
  });

  it('shows the page again for a new query, handing it the query, and scrolls to a place on the page it is on', async () => {
    const sorts: string[] = [];
    await start(
      defineRoutes({
        '/': (_params, query) => {
          sorts.push(query.get('sort') ?? 'none');
          return pageNamed('Shop');
        },
      })
    );

    navigate('/?sort=price');
    await settle();
    navigate('/?sort=price#delivery');
    await settle();

    expect(sorts).toEqual(['none', 'price']);
    expect(document.getElementById('delivery')?.scrollIntoView).toHaveBeenCalled();
  });

  it('opens a page whose place in the URL is not valid percent-encoding, at the top', async () => {
    await start();

    navigate('/cart#%E0%A4');
    await settle();

    expect(heading()).toBe('Cart');
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('shows the failure of a page that throws while it is shown', async () => {
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => () => {
          throw new Error('The cart could not render');
        },
      })
    );

    navigate('/cart');
    await settle();

    expect(alert()).toBe('The cart could not render');
  });

  it("focuses the new page's heading, not one the app shows around the pages", async () => {
    await start();
    document.body.prepend(element('h1', {}, 'Shop app'));

    navigate('/cart');
    await settle();

    expect(document.activeElement?.textContent).toBe('Cart');
  });

  it('adds no history entry for a move to the URL already shown', async () => {
    await start(shop, '/cart');
    const entries = history.length;

    navigate('/cart');
    await settle();

    expect(history.length).toBe(entries);
  });

  it('replaces the history entry for a redirect', async () => {
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/account': () => {
          navigate('/cart', { replace: true });
          return undefined;
        },
        '/cart': () => pageNamed('Cart'),
      })
    );
    const entries = history.length;

    navigate('/account');
    await settle();
    await settle();

    expect(heading()).toBe('Cart');
    expect(history.length).toBe(entries + 1);
    expect(alert()).toBeUndefined();
  });

  it('keeps an entry’s scroll on a replace in place, and leaves it behind on a redirect', async () => {
    await start(shop, '/cart', { reelyScroll: 310 });

    navigate('/cart?sort=price', { replace: true });
    expect(history.state).toEqual({ reelyScroll: 310 });

    navigate('/orders/7', { replace: true });
    expect(history.state).toBeNull();
  });

  it('tells a page the path it is shown at while it renders', async () => {
    const seen: string[] = [];
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => () => {
          seen.push(currentPath());
          return pageNamed('Cart')();
        },
      })
    );

    navigate('/cart');
    await settle();

    expect(seen).toEqual(['/cart']);
  });

  it("focuses the page's h1 over a heading before it, and its first heading when it has no h1", async () => {
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => () => element('div', {}, element('h2', {}, 'Your basket'), element('h1', {}, 'Cart')),
        '/help': () => () => element('div', {}, element('h3', {}, 'Help')),
      })
    );

    navigate('/cart');
    await settle();
    const withH1 = document.activeElement?.textContent;
    navigate('/help');
    await settle();

    expect([withH1, document.activeElement?.textContent]).toEqual(['Cart', 'Help']);
  });

  it('tells bindings the path of the page shown', async () => {
    const { path } = await start();
    const seen: string[] = [];
    const stop = effect(() => void seen.push(`${path()} ${currentPath()}`));

    navigate('/cart');
    await settle();
    stop();

    expect(seen).toEqual(['/ /', '/cart /cart']);
  });

  it('keeps the page shown until the next one has loaded, says it is loading, and drops one a later click overtook', async () => {
    const slowCart = Promise.withResolvers<Page>();
    const slowOrder = Promise.withResolvers<Page>();
    const { loading } = await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => slowCart.promise,
        '/orders/:id': () => slowOrder.promise,
      })
    );
    const seen: boolean[] = [];
    const stop = effect(() => void seen.push(loading()));

    clickLink('Cart');
    await settle();
    const whileLoading = heading();
    clickLink('Order 7');
    slowCart.resolve(pageNamed('Cart'));
    await settle();
    const overtaken = heading();
    slowOrder.resolve(pageNamed('Order 7'));
    await settle();
    stop();

    expect([whileLoading, overtaken, heading()]).toEqual(['Shop', 'Shop', 'Order 7']);
    expect(seen).toEqual([false, true, false]);
  });

  it('tells the whole app that a page is loading, with `pageLoading`', async () => {
    const slowCart = Promise.withResolvers<Page>();
    await start(defineRoutes({ '/': () => pageNamed('Shop'), '/cart': () => slowCart.promise }));
    const seen: boolean[] = [];
    const stop = effect(() => void seen.push(pageLoading()));

    navigate('/cart');
    slowCart.resolve(pageNamed('Cart'));
    await settle();
    stop();

    expect(seen).toEqual([false, true, false]);
  });

  it('shows the failure of a page that does not load, and of a path no route answers', async () => {
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => Promise.reject(new Error('The cart did not load')),
      })
    );

    clickLink('Cart');
    await settle();
    const failed = alert();
    navigate('/orders/7');
    await settle();

    expect(failed).toBe('The cart did not load');
    expect(alert()).toBe('No route answers /orders/7');
  });

  it('loads a page that failed to load again on a move to its address', async () => {
    let cartLoads = 0;
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => (cartLoads++ === 0 ? Promise.reject(new Error('Offline')) : pageNamed('Cart')),
      })
    );
    document.body.append(element('a', { href: '/cart' }, 'Basket'));
    clickLink('Basket');
    await settle();
    const failed = alert();
    const entries = history.length;

    clickLink('Basket');
    await settle();
    const retried = heading();
    navigate('/cart');
    await settle();

    expect([failed, retried]).toEqual(['Offline', 'Cart']);
    expect(history.length).toBe(entries);
    expect(cartLoads).toBe(2);
  });

  it('loads a failed page once when code only replaces its address with itself', async () => {
    let cartLoads = 0;
    await start(
      defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': () => {
          cartLoads++;
          return Promise.reject(new Error('Offline'));
        },
      })
    );

    navigate('/cart');
    await settle();
    navigate(location.href, { replace: true });
    await settle();

    expect(alert()).toBe('Offline');
    expect(cartLoads).toBe(1);
  });

  it('goes where code sends it, with `navigate` or the router', async () => {
    const shown = await start();

    navigate('/orders/9');
    await settle();
    const sent = heading();
    shown.navigate('/cart');
    await settle();

    expect(sent).toBe('Order 9');
    expect(location.pathname).toBe('/cart');
    expect(heading()).toBe('Cart');
  });

  it('stops taking links over, and gives scrolling back to the browser, once stopped', async () => {
    const restoration = history.scrollRestoration;
    const { stop } = await start();
    const whileShown = history.scrollRestoration;

    stop();
    const taken = clickLink('Cart');

    expect(taken).toBe(false);
    expect(whileShown).toBe('manual');
    expect(history.scrollRestoration).toBe(restoration);
  });

  it('stops loading when even the failure page fails, and when it is stopped mid-load', async () => {
    const report = vi.fn();
    vi.stubGlobal('reportError', report);
    history.replaceState(null, '', '/');
    document.body.replaceChildren(outlet);
    const slowCart = Promise.withResolvers<Page>();
    const broken = startRouter(
      defineRoutes({ '/': () => Promise.reject(new Error('No shop')), '/cart': () => slowCart.promise }),
      {
        show: (page) => {
          outlet.replaceChildren(page());
          return outlet;
        },
        fail: () => {
          throw new Error('No failure page either');
        },
      }
    );
    await settle();
    const afterFailure = broken.loading();
    navigate('/cart');
    const whileLoading = broken.loading();
    broken.stop();

    expect([afterFailure, whileLoading, broken.loading()]).toEqual([false, true, false]);
    expect(report).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it('gives scrolling back once, however many times it is stopped', async () => {
    const restoration = history.scrollRestoration;
    const first = await start();
    first.stop();
    const second = await start();

    first.stop();

    expect(history.scrollRestoration).toBe('manual');
    second.stop();
    expect(history.scrollRestoration).toBe(restoration);
  });

  it('stops with the owner it was started under', async () => {
    history.replaceState(null, '', '/');
    document.body.replaceChildren(outlet);
    const left = vi.fn();
    withOwner((dispose) => {
      startRouter(shop, {
        show: (page) => {
          outlet.replaceChildren(page());
          return outlet;
        },
        fail: () => pageNamed('Failed'),
      });
      onCleanup(left);
      setTimeout(dispose, 0);
    });
    await settle();
    await settle();

    expect(left).toHaveBeenCalledOnce();
    expect(clickLink('Cart')).toBe(false);
  });
  describe('with settings kept in the address', () => {
    const shows = vi.fn();

    const startKeeping = async (routes: Routes<Page>, at: string, keep = ['lang']): Promise<Router> => {
      history.replaceState(null, '', at);
      document.body.replaceChildren(outlet);
      router = startRouter(routes, {
        keep,
        show: (page) => {
          shows();
          outlet.replaceChildren(page());
          return outlet;
        },
        fail: (error) => () => element('p', { role: 'alert' }, error.message),
      });
      await settle();
      return router;
    };

    afterEach(() => shows.mockReset());

    it('takes a setting along on every move, out of the routes’ sight', async () => {
      const queries: string[] = [];
      const routes = defineRoutes({
        '/': () => pageNamed('Shop'),
        '/cart': (_params, query) => {
          queries.push(query.toString());
          return pageNamed('Cart');
        },
      });
      await startKeeping(routes, '/?lang=ru');

      clickLink('Cart');
      await settle();
      navigate('/cart?sort=price');
      await settle();

      expect(heading()).toBe('Cart');
      expect(location.search).toBe('?sort=price&lang=ru');
      expect(queries).toEqual(['', 'sort=price']);
    });

    it('shows no new page when only a setting changes', async () => {
      await startKeeping(shop, '/cart?lang=en');
      const page = document.querySelector('section');
      scrollTo.mockReset();

      navigate('/cart?lang=ru', { replace: true });
      await settle();

      expect(location.search).toBe('?lang=ru');
      expect(shows).toHaveBeenCalledTimes(1);
      expect(document.querySelector('section')).toBe(page);
      expect(scrollTo).not.toHaveBeenCalled();
    });

    it('comes back to where the reader had scrolled a page left before the setting was set', async () => {
      await startKeeping(shop, '/orders/7');
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(640);
      clickLink('Cart');
      await settle();
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0);
      navigate('/cart?lang=ru', { replace: true });
      await settle();

      history.back();
      await vi.waitFor(() => expect(heading()).toBe('Order 7'));

      expect(location.search).toBe('?lang=ru');
      expect(scrollTo).toHaveBeenLastCalledWith(0, 640);
    });

    it('leaves a link to a place on the page shown to the browser', async () => {
      await startKeeping(shop, '/?lang=ru');

      expect(clickLink('Reviews')).toBe(false);
    });

    it('takes over a link to a place on the page shown with another setting, which the browser would load anew', async () => {
      await startKeeping(shop, '/?lang=ru');
      document.body.append(element('a', { href: '/?lang=en#reviews' }, 'Reviews in English'));

      expect(clickLink('Reviews in English')).toBe(true);
      await settle();

      expect(location.search).toBe('?lang=en');
      expect(shows).toHaveBeenCalledTimes(1);
    });

    it('goes to the place a link without the setting names every time it is clicked, not only the first', async () => {
      await startKeeping(shop, '/orders/7?lang=ru');
      const place = document.getElementById('delivery');

      clickLink('Delivery of order 7');
      await settle();
      vi.mocked(Element.prototype.scrollIntoView).mockClear();
      clickLink('Delivery of order 7');
      await settle();

      expect(location.search + location.hash).toBe('?lang=ru#delivery');
      expect(shows).toHaveBeenCalledTimes(1);
      expect(place?.scrollIntoView).toHaveBeenCalledOnce();
    });

    it('lets a search kept as a setting follow each keystroke, the page shown once and the input focused', async () => {
      const search = (): Node => element('section', {}, element('h1', {}, 'Search'), element('input', {}));
      const { query } = await startKeeping(defineRoutes({ '/search': () => search }), '/search', ['q']);
      const input = document.querySelector('input');
      input?.focus();
      const seen: (string | null)[] = [];
      const stop = effect(() => void seen.push(query().get('q')));

      for (const typed of ['l', 'la', 'lam']) {
        navigate(`/search?q=${typed}`, { replace: true });
        await settle();
      }
      stop();

      expect(seen).toEqual([null, 'l', 'la', 'lam']);
      expect(currentQuery().get('q')).toBe('lam');
      expect(shows).toHaveBeenCalledTimes(1);
      expect(document.activeElement).toBe(input);
    });

    it('brings the query back with an older kept value on the way back', async () => {
      const { query } = await startKeeping(shop, '/?theme=light', ['theme']);
      clickLink('Cart');
      await settle();
      navigate('/cart?theme=dark', { replace: true });
      const seen: (string | null)[] = [];
      const stop = effect(() => void seen.push(currentQuery().get('theme')));

      history.back();
      await vi.waitFor(() => expect(heading()).toBe('Shop'));
      stop();

      expect(seen).toEqual(['dark', 'light']);
      expect(query().get('theme')).toBe('light');
    });
  });

  it('keeps the query of the page shown until the next one is, which reads its own while it renders', async () => {
    const slowCart = Promise.withResolvers<Page>();
    const rendered: string[] = [];
    const { query } = await start(
      defineRoutes({ '/': () => pageNamed('Shop'), '/cart': () => slowCart.promise }),
      '/?page=2'
    );

    navigate('/cart?sort=price');
    await settle();
    const whileLoading = query().toString();
    slowCart.resolve(() => {
      rendered.push(currentQuery().toString());
      return pageNamed('Cart')();
    });
    await settle();

    expect(whileLoading).toBe('page=2');
    expect(rendered).toEqual(['sort=price']);
    expect(query().toString()).toBe('sort=price');
  });
});

describe('memoryHistory', () => {
  const panel = document.createElement('div');
  let router: Router | undefined;
  let unfollow: () => void = () => undefined;

  const mail = defineRoutes({
    '/': () => ({ title: 'Inbox', view: pageNamed('Inbox') }),
    '/cart': () => ({ title: 'Cart', view: pageNamed('Cart') }),
    '/orders/:id': ({ id }) => ({ title: `Order ${id}`, view: pageNamed(`Order ${id}`) }),
  });

  const start = async (at?: string): Promise<RouterHistory> => {
    history.replaceState(null, '', '/site/page');
    document.body.replaceChildren(element('a', { href: '/cart' }, 'Site cart'), panel);
    const inPanel = memoryHistory(at);
    router = startRouter(mail, {
      history: inPanel,
      show: ({ title, view }) => {
        panel.replaceChildren(element('h2', {}, title), view());
        return panel;
      },
      fail: (error) => ({ title: 'Failed', view: () => element('p', { role: 'alert' }, error.message) }),
    });
    unfollow = followLinks(panel, inPanel.navigate);
    await settle();
    return inPanel;
  };

  afterEach(() => {
    unfollow();
    router?.stop();
    router = undefined;
  });

  it('shows the pages of its own address, and leaves the location of the document alone', async () => {
    const { path } = await start('/orders/3');
    const seen: string[] = [];
    const stop = effect(() => void seen.push(path()));

    clickLink('Cart');
    await settle();
    stop();

    expect(heading()).toBe('Cart');
    expect(seen).toEqual(['/orders/3', '/cart']);
    expect(location.pathname).toBe('/site/page');
    expect(document.activeElement).toBe(panel.querySelector('h1'));
  });

  it('starts at the root, follows only the links `followLinks` gives it, and goes where it is sent, `replace` or not', async () => {
    const inPanel = await start();
    const first = heading();

    const outside = clickLink('Site cart');
    inPanel.navigate('/orders/5');
    await settle();
    const sent = heading();
    inPanel.navigate('/orders/6', { replace: true });
    await settle();

    expect(first).toBe('Inbox');
    expect(outside).toBe(false);
    expect([sent, heading()]).toEqual(['Order 5', 'Order 6']);
  });

  it('says when a page of its own is loading, and leaves `pageLoading` alone', async () => {
    const inPanel = await start('/');

    inPanel.navigate('/orders/1');
    const whileMoving = [inPanel.loading(), pageLoading()];
    await settle();

    expect(whileMoving).toEqual([true, false]);
    expect(inPanel.loading()).toBe(false);
  });

  it('loads a page that failed to load again on a move to its address', async () => {
    let failing = true;
    history.replaceState(null, '', '/site/page');
    document.body.replaceChildren(panel);
    const inPanel = memoryHistory('/cart');
    router = startRouter(
      defineRoutes({ '/cart': () => (failing ? Promise.reject(new Error('Offline')) : pageNamed('Cart')) }),
      {
        history: inPanel,
        show: (page) => {
          panel.replaceChildren(page());
          return panel;
        },
        fail: (error) => () => element('p', { role: 'alert' }, error.message),
      }
    );
    await settle();
    const failed = alert();

    failing = false;
    inPanel.navigate('/cart');
    await settle();

    expect([failed, heading()]).toEqual(['Offline', 'Cart']);
  });

  it('follows its own query, a setting-only change too', async () => {
    history.replaceState(null, '', '/site/page?q=site');
    document.body.replaceChildren(panel);
    const inPanel = memoryHistory('/search?q=a');
    const shows = vi.fn();
    router = startRouter(defineRoutes({ '/search': () => pageNamed('Search') }), {
      history: inPanel,
      keep: ['q'],
      show: (page) => {
        shows();
        panel.replaceChildren(page());
        return panel;
      },
      fail: (error) => () => element('p', { role: 'alert' }, error.message),
    });
    await settle();
    const seen: (string | null)[] = [];
    const stop = effect(() => void seen.push(inPanel.query().get('q')));

    inPanel.navigate('?q=ab');
    await settle();
    stop();

    expect(seen).toEqual(['a', 'ab']);
    expect(router.query().get('q')).toBe('ab');
    expect(shows).toHaveBeenCalledTimes(1);
  });

  it('reads a link against its own address', async () => {
    await start('/orders/3');
    panel.append(element('a', { href: '7' }, 'Next order'));

    clickLink('Next order');
    await settle();

    expect(heading()).toBe('Order 7');
  });
});

describe('followLinks', () => {
  it('stops following links once stopped, or with the owner it was called under', () => {
    const area = element('div', {}, element('a', { href: '/cart' }, 'Cart'));
    document.body.replaceChildren(area);
    const followed: string[] = [];

    const stop = followLinks(area, (to) => followed.push(to));
    clickLink('Cart');
    stop();
    clickLink('Cart');
    withOwner((dispose) => {
      followLinks(area, (to) => followed.push(`owned ${to}`));
      clickLink('Cart');
      dispose();
    });
    const afterDispose = clickLink('Cart');

    expect(followed).toEqual(['/cart', 'owned /cart']);
    expect(afterDispose).toBe(false);
  });
});
