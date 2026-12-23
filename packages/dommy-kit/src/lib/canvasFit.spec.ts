import { effect, mount } from '@reely/dommy';

import { canvasFit, type CanvasFit } from '../index';

class FakeResizeObserver {
  public static readonly observers = new Set<FakeResizeObserver>();
  public constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.observers.add(this);
  }
  public static resize(width: number, height: number): void {
    for (const observer of FakeResizeObserver.observers) {
      observer.callback(
        [{ contentRect: { width, height } } as ResizeObserverEntry],
        observer as unknown as ResizeObserver
      );
    }
  }
  public observe(): void {
    // the test resizes by hand
  }
  public disconnect(): void {
    FakeResizeObserver.observers.delete(this);
  }
}

// a screen whose pixel ratio the test changes: only the query of the current ratio hears of it
const fakeScreen = (initial: number): { move: (ratio: number) => void; listeners: () => number } => {
  const lists = new Map<string, EventTarget>();
  let count = 0;
  let current = initial;
  vi.stubGlobal('devicePixelRatio', initial);
  vi.stubGlobal('matchMedia', (query: string) => {
    const target = lists.get(query) ?? new EventTarget();
    lists.set(query, target);
    return {
      addEventListener: (type: string, listener: EventListener, options?: AddEventListenerOptions) => {
        count += 1;
        options?.signal?.addEventListener('abort', () => (count -= 1));
        target.addEventListener(type, listener, options);
      },
    };
  });
  return {
    move: (ratio) => {
      const left = lists.get(`(resolution: ${current}dppx)`);
      current = ratio;
      vi.stubGlobal('devicePixelRatio', ratio);
      left?.dispatchEvent(new Event('change'));
    },
    listeners: () => count,
  };
};

// jsdom lays out nothing: the element gets its client size by hand
const layOut = (element: Element, width: number, height: number): void => {
  Object.defineProperties(element, {
    clientWidth: { configurable: true, get: () => width },
    clientHeight: { configurable: true, get: () => height },
  });
};

const attached = (width: number, height: number): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  layOut(canvas, width, height);
  document.body.append(canvas);
  return canvas;
};

describe('canvasFit', () => {
  const setTransform = vi.fn();

  beforeEach(() => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    // jsdom has no canvas context
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      setTransform,
    } as unknown as CanvasRenderingContext2D as never);
  });

  afterEach(() => {
    FakeResizeObserver.observers.clear();
    document.body.replaceChildren();
    setTransform.mockClear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('gives the bitmap the pixels of the screen and the context CSS pixels, at once', () => {
    fakeScreen(2);
    const canvas = attached(300.4, 150);

    const fit = canvasFit(canvas);

    expect(fit.value).toEqual({ ctx: canvas.getContext('2d'), width: 300.4, height: 150, dpr: 2 });
    expect([canvas.width, canvas.height]).toEqual([601, 300]);
    expect(setTransform).toHaveBeenLastCalledWith(2, 0, 0, 2, 0, 0);
  });

  it('refits and reruns the drawing effect when the box changes', () => {
    fakeScreen(2);
    const canvas = attached(300, 150);
    const drawn: string[] = [];
    const fit = canvasFit(canvas);
    effect(() => {
      drawn.push(`${fit.value.width}x${fit.value.height} on ${canvas.width}x${canvas.height}`);
    });

    FakeResizeObserver.resize(400, 200);

    expect(drawn).toEqual(['300x150 on 600x300', '400x200 on 800x400']);
  });

  it('leaves the drawing alone when the box is reported as it already is', () => {
    const canvas = attached(300, 150);
    const fit = canvasFit(canvas);
    const first = fit.value;

    FakeResizeObserver.resize(300, 150);

    expect(fit.value).toBe(first);
    expect(setTransform).toHaveBeenCalledTimes(1);
  });

  it('refits each time the window moves to a screen of another pixel ratio', () => {
    const screen = fakeScreen(1);
    const canvas = attached(300, 150);
    const fit = canvasFit(canvas);

    screen.move(2);
    const second = [fit.value.dpr, canvas.width, canvas.height];
    screen.move(1.5);

    expect(second).toEqual([2, 600, 300]);
    expect([fit.value.dpr, canvas.width, canvas.height]).toEqual([1.5, 450, 225]);
    expect(screen.listeners()).toBe(1);
  });

  it('keeps the pixel ratio where there is no `matchMedia`', () => {
    vi.stubGlobal('matchMedia', undefined);
    vi.stubGlobal('devicePixelRatio', 3);

    const fit = canvasFit(attached(100, 50));

    expect(fit.value.dpr).toBe(3);
  });

  it('keeps the last fit while the canvas has no box, as under `display: none`', () => {
    const screen = fakeScreen(1);
    const canvas = attached(300, 150);
    const fit = canvasFit(canvas);
    const shown = fit.value;

    FakeResizeObserver.resize(0, 0);
    screen.move(2);
    const hidden = [fit.value, canvas.width, canvas.height];
    FakeResizeObserver.resize(300, 150);

    expect(hidden).toEqual([shown, 300, 150]);
    expect([fit.value.dpr, canvas.width, canvas.height]).toEqual([2, 600, 300]);
  });

  it('is 0 × 0 and leaves the bitmap alone until a canvas a render inserts has its box', async () => {
    fakeScreen(2);
    const host = document.createElement('div');
    document.body.append(host);
    const canvas = document.createElement('canvas');
    let fit: { value: CanvasFit } | undefined;
    mount(host, () => {
      fit = canvasFit(canvas);
      layOut(canvas, 320, 180);
      return canvas;
    });

    const inRender = [fit?.value.width, fit?.value.height, canvas.width];
    await Promise.resolve();

    expect(inRender).toEqual([0, 0, 300]);
    expect([fit?.value.width, fit?.value.height, canvas.width]).toEqual([320, 180, 640]);
  });

  it('holds the CSS size of a canvas that had none, so the box does not grow with its bitmap', () => {
    fakeScreen(2);
    const canvas = document.createElement('canvas');
    // no CSS size: the box is the bitmap's
    Object.defineProperties(canvas, {
      clientWidth: { get: () => Number.parseFloat(canvas.style.width) || canvas.width },
      clientHeight: { get: () => Number.parseFloat(canvas.style.height) || canvas.height },
    });
    document.body.append(canvas);

    canvasFit(canvas);

    expect([canvas.clientWidth, canvas.clientHeight]).toEqual([300, 150]);
    expect([canvas.width, canvas.height]).toEqual([600, 300]);
  });

  it('leaves the style of a canvas sized by CSS alone', () => {
    fakeScreen(2);
    const canvas = attached(300, 150);

    canvasFit(canvas);

    expect(canvas.getAttribute('style')).toBeNull();
  });

  it('stops observing and listening when its render is disposed', () => {
    const screen = fakeScreen(1);
    const canvas = attached(300, 150);
    const dispose = mount(document.createElement('div'), () => {
      canvasFit(canvas);
      return null;
    });
    screen.move(2);
    const held = [FakeResizeObserver.observers.size, screen.listeners()];

    dispose();

    expect(held).toEqual([1, 1]);
    expect([FakeResizeObserver.observers.size, screen.listeners()]).toEqual([0, 0]);
  });

  it('throws where the canvas gives no 2d context, holding nothing', () => {
    const screen = fakeScreen(1);
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    expect(() => canvasFit(attached(300, 150))).toThrow('canvasFit: the canvas has no 2d context');
    expect([FakeResizeObserver.observers.size, screen.listeners()]).toEqual([0, 0]);
  });
});
