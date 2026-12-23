import { effect, mount } from '@reely/dommy';
import type { Signal } from '@reely/dommy';
import { noop } from '@reely/utils';

import { persisted } from '../index';

const memoryStorage = (entries: Record<string, string> = {}): Storage => {
  const items = new Map(Object.entries(entries));
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => void items.delete(key),
    setItem: (key, value) => void items.set(key, value),
  };
};

const brokenGuard = (_stored: unknown): _stored is string => {
  throw new Error('broken guard');
};

const isNullableString = (stored: unknown): stored is string | null => stored === null || typeof stored === 'string';

const fromAnotherTab = (init: StorageEventInit): void => {
  window.dispatchEvent(new StorageEvent('storage', { storageArea: localStorage, ...init }));
};

describe('persisted', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('starts from the stored value and stores every write', () => {
    const storage = memoryStorage({ theme: '"dark"' });
    const theme = persisted('theme', 'light', { storage });

    const stored = theme.value;
    theme.value = 'contrast';

    expect(stored).toBe('dark');
    expect(storage.getItem('theme')).toBe('"contrast"');
  });

  it('starts from the initial value when nothing, or something of another kind, is stored', () => {
    const storage = memoryStorage({ tab: '42' });

    expect(persisted('lang', 'en', { storage }).value).toBe('en');
    expect(persisted('tab', 'garage', { storage }).value).toBe('garage');
  });

  it('writes nothing until the value changes, so a refused stored value survives', () => {
    const storage = memoryStorage({ tab: '42' });
    const setItem = vi.spyOn(storage, 'setItem');

    const tab = persisted('tab', 'garage', { storage });
    const untouched = storage.getItem('tab');
    tab.value = 'race';
    tab.value = 'garage';

    expect(untouched).toBe('42');
    expect(setItem).toHaveBeenCalledTimes(2);
    expect(storage.getItem('tab')).toBe('"garage"');
  });

  it('starts from the initial value when the guard throws', () => {
    const storage = memoryStorage({ lang: '"ru"' });

    expect(persisted('lang', 'en', { storage, is: brokenGuard }).value).toBe('en');
  });

  it('keeps a nullable value, read back through `is`', () => {
    const storage = memoryStorage({ user: '"kenji"' });

    const user = persisted<string | null>('user', null, { storage, is: isNullableString });
    const read = user.value;
    user.value = null;

    expect(read).toBe('kenji');
    expect(storage.getItem('user')).toBe('null');
    // @ts-expect-error a nullable value has no kind to check against: `is` is required
    persisted<string | null>('user', null, { storage });
  });

  it('keeps working in memory when the storage throws', () => {
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    };
    const tab = persisted('tab', 'race', { storage });

    tab.value = 'garage';

    expect(tab.value).toBe('garage');
  });

  it('tries the storage again on the next write after it throws', () => {
    const storage = memoryStorage();
    const setItem = vi
      .fn<Storage['setItem']>()
      .mockImplementationOnce(() => {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      })
      .mockImplementation((key, value) => storage.setItem(key, value));
    const garage = persisted('garage', ['Volvo'], { storage: { getItem: (key) => storage.getItem(key), setItem } });

    garage.value = ['Volvo', 'Saab'];
    garage.value = ['Volvo', 'Saab', 'Audi'];

    expect(setItem).toHaveBeenCalledTimes(2);
    expect(storage.getItem('garage')).toBe('["Volvo","Saab","Audi"]');
  });

  it('reports a failed save, and still follows other tabs in the storage it saves to', () => {
    const quota = new DOMException('Quota exceeded', 'QuotaExceededError');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw quota;
    });
    const onSaveError = vi.fn();
    const garage = persisted('garage', ['Volvo'], { onSaveError });

    garage.value = ['Volvo', 'Saab'];
    fromAnotherTab({ key: 'garage', newValue: '["Audi"]' });

    expect(onSaveError).toHaveBeenCalledExactlyOnceWith(quota);
    expect(garage.value).toEqual(['Audi']);
  });

  it('reports a throwing `onSaveError` as uncaught, and keeps the value', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Quota exceeded', 'QuotaExceededError');
    });
    const reportError = vi.fn();
    vi.stubGlobal('reportError', reportError);
    const banner = new Error('banner failed');
    const garage = persisted('garage', ['Volvo'], {
      onSaveError: () => {
        throw banner;
      },
    });

    const write = (): void => {
      garage.value = ['Saab'];
    };

    expect(write).not.toThrow();
    expect(garage.value).toEqual(['Saab']);
    expect(reportError).toHaveBeenCalledWith(banner);
  });

  it('lets a generic wrapper pass `is` on, `undefined` included', () => {
    const stored = <T>(key: string, initial: T, is?: (value: unknown) => value is T): Signal<T> =>
      persisted(`app:${key}`, initial, { onSaveError: noop, is });

    const lang = stored('lang', 'en');
    const user = stored<string | null>('user', null, isNullableString);
    lang.value = 'ru';

    expect([localStorage.getItem('app:lang'), user.value]).toEqual(['"ru"', null]);
  });

  it('follows a write from another tab until its render is disposed, without writing it back', () => {
    let lang: { value: string } | undefined;
    const dispose = mount(document.createElement('div'), () => {
      lang = persisted('lang', 'en');
      return null;
    });
    const setItem = vi.spyOn(Storage.prototype, 'setItem');

    fromAnotherTab({ key: 'lang', newValue: '"ru"' });
    const followed = lang?.value;
    dispose();
    fromAnotherTab({ key: 'lang', newValue: '"en"' });

    expect(followed).toBe('ru');
    expect(lang?.value).toBe('ru');
    expect(setItem).not.toHaveBeenCalled();
  });

  it('stores a value an effect corrects while following another tab', () => {
    const lang = persisted('lang', 'en');
    effect(() => {
      if (lang.value === 'RU') {
        lang.value = 'ru';
      }
    });

    fromAnotherTab({ key: 'lang', newValue: '"RU"' });

    expect(lang.value).toBe('ru');
    expect(localStorage.getItem('lang')).toBe('"ru"');
  });

  it('resets to the initial value when another tab clears the storage', () => {
    const lang = persisted('lang', 'en');
    lang.value = 'ru';

    fromAnotherTab({ key: null, newValue: null });

    expect(lang.value).toBe('en');
  });

  it('follows only the storage area it uses', () => {
    const lang = persisted('lang', 'en');
    const tab = persisted('tab', 'race', { storage: memoryStorage() });

    fromAnotherTab({ key: 'lang', newValue: '"ru"', storageArea: sessionStorage });
    fromAnotherTab({ key: null, storageArea: sessionStorage });
    fromAnotherTab({ key: 'tab', newValue: '"garage"' });

    expect(lang.value).toBe('en');
    expect(tab.value).toBe('race');
  });

  it('ignores a write from another tab when the guard throws', () => {
    const errors = vi.fn();
    window.addEventListener('error', errors);
    const lang = persisted('lang', 'en', { is: brokenGuard });

    fromAnotherTab({ key: 'lang', newValue: '"ru"' });
    window.removeEventListener('error', errors);

    expect(lang.value).toBe('en');
    expect(errors).not.toHaveBeenCalled();
  });

  it('keeps the signals of one key and storage in step, with one write to the storage', () => {
    const storage = memoryStorage();
    const setItem = vi.spyOn(storage, 'setItem');
    const a = persisted('laps', 0, { storage });
    const b = persisted('laps', 0, { storage });
    const other = persisted('pits', 0, { storage });
    const elsewhere = persisted('laps', 0, { storage: memoryStorage() });

    a.value = 5;
    const followed = b.value;
    b.value = 7;

    expect([followed, a.value, other.value, elsewhere.value]).toEqual([5, 7, 0, 0]);
    expect(setItem).toHaveBeenCalledTimes(2);
    expect(storage.getItem('laps')).toBe('7');
  });

  it('lets go of a twin when its render is disposed', () => {
    const storage = memoryStorage();
    const kept = persisted('flag', 'green', { storage });
    let gone: Signal<string> | undefined;
    const dispose = mount(document.createElement('div'), () => {
      gone = persisted('flag', 'green', { storage });
      return null;
    });

    kept.value = 'yellow';
    const followed = gone?.value;
    dispose();
    kept.value = 'red';

    expect([followed, gone?.value]).toEqual(['yellow', 'yellow']);
  });

  it('settles every twin on a value an effect corrects while following', () => {
    const storage = memoryStorage();
    const a = persisted('locale', 'en', { storage });
    const b = persisted('locale', 'en', { storage });
    const c = persisted('locale', 'en', { storage });
    effect(() => {
      if (b.value === 'RU') {
        b.value = 'ru';
      }
    });

    a.value = 'RU';

    expect([a.value, b.value, c.value, storage.getItem('locale')]).toEqual(['ru', 'ru', 'ru', '"ru"']);
  });

  it('keeps twins in step while the storage itself is blocked', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('Blocked', 'SecurityError');
    });
    const a = persisted('blocked', 0);
    const b = persisted('blocked', 0);

    a.value = 3;

    expect(b.value).toBe(3);
  });
});
