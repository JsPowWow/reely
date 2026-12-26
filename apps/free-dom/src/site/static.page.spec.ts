import { noop } from '@reely/utils';

import { pageEnd, pageStart } from './head.html';
import * as painting from './painted';
import { handover, staticPage } from './static.page';

const prerendered = (inner: string): HTMLElement => {
  const body = document.createElement('div');
  body.innerHTML = `<noscript>n</noscript><!--${pageStart}-->${inner}<!--${pageEnd}-->`;
  document.body.append(body);
  return body;
};

describe('the prerendered page', () => {
  afterEach(() => {
    document.body.replaceChildren();
    delete document.documentElement.dataset['pending'];
  });

  it('is not there when the file came without one', () => {
    expect(staticPage(document.createElement('div'))).toBeNull();
  });

  it('gives its place to the app, once, keeping what stands around it', () => {
    const body = prerendered('<header>h</header><main>m</main>');
    const takeOver = staticPage(body);

    takeOver?.();
    body.append(document.createElement('main'));
    takeOver?.();

    expect(body.innerHTML).toBe('<noscript>n</noscript><main></main>');
  });

  it('shows the page held back for another language', () => {
    const body = prerendered('<main>m</main>');
    document.documentElement.dataset['pending'] = '';

    staticPage(body)?.();

    expect(document.documentElement.dataset['pending']).toBeUndefined();
  });

  it('lets its controls be once the app has its place', () => {
    const body = prerendered('<main><button>b</button></main>');
    document.documentElement.dataset['starting'] = '';

    staticPage(body)?.();

    expect(document.documentElement.dataset['starting']).toBeUndefined();
  });

  it('keeps the focus on the same link of the app', async () => {
    const body = prerendered('<a href="/a">a</a><a href="/b">b</a>');
    body.querySelectorAll('a')[1]?.focus();

    staticPage(body)?.();
    body.insertAdjacentHTML('beforeend', '<a href="/a">a</a><a href="/b">b</a>');
    await new Promise((turn) => setTimeout(turn));

    expect(document.activeElement?.getAttribute('href')).toBe('/b');
  });
});

describe('the handover to the app', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it("leaves the file's page until a route's page is rendered in its place", async () => {
    const body = prerendered('<main>file</main>');
    const view = document.createElement('main');
    const { routes, ready } = handover(body, async () => (): HTMLElement => view);

    await ready('/');
    const page = await routes('/');
    expect(body.querySelector('main')?.textContent).toBe('file');

    expect(page?.()).toBe(view);
    expect(body.querySelector('main')).toBeNull();
  });

  it('unmarks the page when the file came without one, as in development', () => {
    document.documentElement.dataset['starting'] = '';

    handover(document.createElement('div'), async () => undefined).takeOver();

    expect(document.documentElement.dataset['starting']).toBeUndefined();
  });

  it("is not ready before the file's page has been painted, which the app is about to replace", async () => {
    vi.spyOn(painting, 'painted').mockReturnValue(new Promise(noop));
    const { ready } = handover(prerendered('<main>file</main>'), async () => undefined);
    const done = vi.fn();
    void ready('/').then(done);
    await new Promise((turn) => setTimeout(turn, 20));

    expect(done).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });

  it('passes on an address no route answers, and gets ready even for one that fails to load', async () => {
    const { routes, ready } = handover(prerendered('<main>file</main>'), async (address) => {
      if (address === '/') {
        return undefined;
      }
      throw new Error('offline');
    });

    await expect(routes('/')).resolves.toBeUndefined();
    await expect(ready('/gone')).resolves.toBeUndefined();
  });
});

describe('a link to a place, opened in another language than its file', () => {
  let loaded: PromiseWithResolvers<readonly FontFace[]>;
  const load = vi.fn();

  beforeEach(() => {
    loaded = Promise.withResolvers();
    load.mockReturnValue(loaded.promise);
    Object.defineProperty(document, 'fonts', { configurable: true, value: { load } });
    document.documentElement.dataset['pending'] = '';
    history.replaceState(null, '', '/#server');
  });

  afterEach(() => {
    Reflect.deleteProperty(document, 'fonts');
    delete document.documentElement.dataset['pending'];
    history.replaceState(null, '', '/');
    document.body.replaceChildren();
    load.mockReset();
    vi.useRealTimers();
  });

  const readied = async (): Promise<() => void> => {
    const done = vi.fn();
    void handover(prerendered('<main>file</main>'), async () => undefined)
      .ready('/')
      .then(done);
    await vi.advanceTimersByTimeAsync(0);
    return done;
  };

  it('is ready once the faces of its words are in, so that it is first seen at the place', async () => {
    vi.useFakeTimers();
    const done = await readied();
    expect(done).not.toHaveBeenCalled();

    loaded.resolve([]);
    await vi.advanceTimersByTimeAsync(0);

    expect(done).toHaveBeenCalled();
    expect(load).toHaveBeenCalledWith('400 1em "Golos Text"', expect.any(String));
  });

  it('waits three seconds for them at most', async () => {
    vi.useFakeTimers();
    const done = await readied();

    await vi.advanceTimersByTimeAsync(3000);

    expect(done).toHaveBeenCalled();
  });

  it('asks for none without a place to hold', async () => {
    history.replaceState(null, '', '/');

    await handover(prerendered('<main>file</main>'), async () => undefined).ready('/');

    expect(load).not.toHaveBeenCalled();
  });
});
