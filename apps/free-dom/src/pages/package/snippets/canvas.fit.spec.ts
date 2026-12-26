import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { vi } from 'vitest';

const read = (path: string): string => readFileSync(resolve(import.meta.dirname, path), 'utf8');

describe('the canvasFit listing', () => {
  // jsdom draws nothing, lays nothing out and observes no size
  const context = { setTransform: vi.fn(), clearRect: vi.fn(), fillRect: vi.fn() };

  beforeAll(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(308);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(40);
  });

  afterAll(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it('draws in CSS pixels, and again when the car moves', async () => {
    await import('./canvas.fit');
    document.querySelector('canvas')?.click();

    expect(context.fillRect.mock.calls.map(([x, y]) => [Math.round(x), y])).toEqual([
      [75, 16],
      [105, 16],
    ]);
  });

  it('is the one the package’s README gives', () => {
    const readme = read('../../../../../../packages/dommy-kit/README.md');

    expect(readme).toContain('```ts\n' + read('./canvas.fit.ts') + '```');
  });
});
