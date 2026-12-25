import { mount } from '@reely/dommy';

import { chooseLocale } from '../i18n/locale';
import { textsLoaded } from '../i18n/localized';
import { SiteHeader } from './site.header';

const root = document.documentElement;

/** The system's `prefers-color-scheme`, which a test turns over as the reader's machine would. */
const systemScheme = (dark: boolean): ((dark: boolean) => void) => {
  const list = Object.assign(new EventTarget(), { matches: dark });
  vi.stubGlobal('matchMedia', () => list);
  return (next) => {
    list.matches = next;
    list.dispatchEvent(Object.assign(new Event('change'), { matches: next }));
  };
};

const header = (): { toggle: HTMLButtonElement; dispose: VoidFunction } => {
  const host = document.createElement('div');
  const dispose = mount(host, () => <SiteHeader />);
  const toggle = host.querySelector<HTMLButtonElement>('button[data-theme-toggle]');
  if (!toggle) {
    throw new Error('No theme toggle');
  }
  return { toggle, dispose };
};

const stored = (): unknown => JSON.parse(localStorage.getItem('reely.theme') ?? 'null');

describe('the theme toggle', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    // back to following the system
    root.dataset['theme'] &&
      window.dispatchEvent(new StorageEvent('storage', { key: null, storageArea: localStorage }));
    localStorage.clear();
    chooseLocale('en');
  });

  it('is a button named for the dark theme, in the language of the site', async () => {
    const { toggle, dispose } = header();

    expect(toggle.getAttribute('aria-label')).toBe('Dark theme');
    expect(toggle.getAttribute('type')).toBe('button');

    chooseLocale('ru');
    await textsLoaded();

    expect(toggle.getAttribute('aria-label')).toBe('Тёмная тема');
    dispose();
  });

  it('follows the system until the reader chooses', () => {
    const turnSystem = systemScheme(true);
    const { toggle, dispose } = header();

    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(root.hasAttribute('data-theme')).toBe(false);

    turnSystem(false);

    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(root.hasAttribute('data-theme')).toBe(false);
    dispose();
  });

  it('sets the theme on the page and keeps it, and follows the system again once both agree', () => {
    systemScheme(false);
    const { toggle, dispose } = header();

    toggle.click();

    expect(root.getAttribute('data-theme')).toBe('dark');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(stored()).toBe('dark');

    toggle.click();

    expect(root.hasAttribute('data-theme')).toBe(false);
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(stored()).toBeNull();
    dispose();
  });

  it('takes the light theme on a dark system', () => {
    systemScheme(true);
    const { toggle, dispose } = header();

    toggle.click();

    expect(root.getAttribute('data-theme')).toBe('light');
    expect(stored()).toBe('light');
    dispose();
  });

  it('shows the choice of the last visit', async () => {
    localStorage.setItem('reely.theme', JSON.stringify('dark'));
    vi.resetModules();

    await import('./theme');

    expect(root.getAttribute('data-theme')).toBe('dark');
  });
});
