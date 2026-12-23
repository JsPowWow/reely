import { reloadOnStaleChunk } from './stale.chunk';

const memoryStorage = (): Pick<Storage, 'getItem' | 'setItem'> => {
  const items = new Map<string, string>();
  return { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => void items.set(key, value) };
};

const fail = (target: EventTarget, message: string): void => {
  target.dispatchEvent(Object.assign(new Event('vite:preloadError'), { payload: new TypeError(message) }));
};

const gone = 'Failed to fetch dynamically imported module: https://reely.test/assets/docs.page-old.js';

describe('reloadOnStaleChunk', () => {
  it('reloads when a chunk fails to load, and only once for the same chunk, however often the page opens', () => {
    const storage = memoryStorage();
    const reload = vi.fn();
    const firstVisit = new EventTarget();
    reloadOnStaleChunk(firstVisit, { storage, reload });

    fail(firstVisit, gone);
    const afterReload = new EventTarget();
    reloadOnStaleChunk(afterReload, { storage, reload });
    fail(afterReload, gone);

    expect(reload).toHaveBeenCalledOnce();
  });

  it('reloads again for a chunk of a later deploy', () => {
    const reload = vi.fn();
    const target = new EventTarget();
    reloadOnStaleChunk(target, { storage: memoryStorage(), reload });

    fail(target, gone);
    fail(target, gone.replace('old', 'newer'));

    expect(reload).toHaveBeenCalledTimes(2);
  });

  it('never reloads where it cannot remember that it did', () => {
    const reload = vi.fn();
    const target = new EventTarget();
    const blocked = (): never => {
      throw new DOMException('denied', 'SecurityError');
    };
    reloadOnStaleChunk(target, { storage: { getItem: blocked, setItem: blocked }, reload });

    fail(target, gone);

    expect(reload).not.toHaveBeenCalled();
  });

  it('never reloads offline, where a reload would lose the page', () => {
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const reload = vi.fn();
    const target = new EventTarget();
    reloadOnStaleChunk(target, { storage: memoryStorage(), reload });

    fail(target, gone);

    expect(reload).not.toHaveBeenCalled();
    vi.restoreAllMocks();
  });
});
