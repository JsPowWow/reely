/**
 * @vitest-environment jsdom
 * @vitest-environment-options {"runScripts": "dangerously"}
 */
import { holdForFonts, showWithFonts } from './head.html';

const run = (code: string): void => {
  const script = document.createElement('script');
  script.textContent = code;
  document.head.append(script);
  script.remove();
};

const held = (): boolean => document.documentElement.dataset['fonts'] !== undefined;

const fontsThat = (ready: Promise<void>): void => {
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready } });
};

describe('a prerendered page and its fonts', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('is held until the faces its layout asks for are in', async () => {
    let arrive: VoidFunction = () => undefined;
    fontsThat(new Promise<void>((resolve) => (arrive = resolve)));
    run(holdForFonts);
    run(showWithFonts);
    expect(held()).toBe(true);

    arrive();
    await vi.waitFor(() => expect(held()).toBe(false));
  });

  it('is shown after three seconds whatever the fonts do', () => {
    vi.useFakeTimers();
    fontsThat(new Promise<void>(() => undefined));
    run(holdForFonts);
    run(showWithFonts);
    vi.advanceTimersByTime(3000);

    expect(held()).toBe(false);
  });
});
