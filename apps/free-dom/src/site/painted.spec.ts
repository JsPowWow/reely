import { painted } from './painted';

type PaintCallback = (list: { getEntriesByName: (name: string) => unknown[] }, observer: object) => void;

// a browser that reports its paints when the test says
const observePaints = (): ((...names: string[]) => void) => {
  let report: PaintCallback | null = null;
  const observer = { disconnect: vi.fn() };
  vi.stubGlobal(
    'PerformanceObserver',
    class {
      public static readonly supportedEntryTypes = ['paint'];
      public observe = vi.fn();
      constructor(callback: PaintCallback) {
        report = callback;
      }
    }
  );
  return (...names) => report?.({ getEntriesByName: (name) => names.filter((each) => each === name) }, observer);
};

const settled = async (promise: Promise<void>): Promise<boolean> => {
  let done = false;
  void promise.then(() => (done = true));
  await vi.advanceTimersByTimeAsync(0);
  return done;
};

describe('the wait for the page to be painted', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('lasts until the browser has painted content', async () => {
    const paint = observePaints();
    const wait = painted();

    paint('first-paint');
    await expect(settled(wait)).resolves.toBe(false);
    paint('first-contentful-paint');
    await expect(settled(wait)).resolves.toBe(true);
  });

  it('is over at once in a hidden tab, which paints nothing', async () => {
    observePaints();
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');

    await expect(settled(painted())).resolves.toBe(true);
  });

  it('is over at once in a browser that does not report paints', async () => {
    vi.stubGlobal('PerformanceObserver', undefined);

    await expect(settled(painted())).resolves.toBe(true);
  });

  it('does not last for ever should no paint be reported', async () => {
    observePaints();
    const wait = painted();

    await vi.advanceTimersByTimeAsync(5000);

    await expect(settled(wait)).resolves.toBe(true);
  });
});
