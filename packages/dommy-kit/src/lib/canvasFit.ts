import { isSomeFunction } from '@reely/basics';
import { computed, effect, signal } from '@reely/signals';
import type { Computed } from '@reely/signals';
import { isNil } from '@reely/utils';

import { listen } from './listen';
import { size } from './size';

/** A canvas fitted to its box: draw on `ctx` in CSS pixels, up to `width` × `height`. */
export interface CanvasFit {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Bitmap pixels per CSS pixel. */
  dpr: number;
}

// a query matches one ratio only, so each change is heard by a query of the ratio just left
const pixelRatio = (): Computed<number> => {
  const ratio = signal(window.devicePixelRatio);
  if (isSomeFunction(window.matchMedia)) {
    effect(() => {
      listen(window.matchMedia(`(resolution: ${ratio.value}dppx)`), 'change', () => {
        ratio.value = window.devicePixelRatio;
      });
    });
  }
  return computed(() => ratio.value);
};

// a canvas with no CSS size takes its box from the bitmap, and would grow with every fit
const resizeBitmap = (canvas: HTMLCanvasElement, { width, height, dpr }: CanvasFit): void => {
  const { clientWidth, clientHeight } = canvas;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  // a pixel of difference is a side that follows the other through the aspect ratio, rounded
  if (Math.abs(canvas.clientWidth - clientWidth) > 1) {
    canvas.style.width = `${width}px`;
  }
  if (Math.abs(canvas.clientHeight - clientHeight) > 1) {
    canvas.style.height = `${height}px`;
  }
};

/**
 * Keeps the bitmap of `canvas` at the pixels of its box on this screen, and its 2d context scaled to
 * CSS pixels, until the render that created it is disposed. Each new fit clears the canvas and is a
 * new value: draw in an effect that reads it. `width` and `height` are 0 until the canvas has a box;
 * a box that goes (`display: none`) keeps the last fit. Throws when the canvas gives no 2d context.
 */
export const canvasFit = (canvas: HTMLCanvasElement): Computed<CanvasFit> => {
  const ctx = canvas.getContext('2d');
  if (isNil(ctx)) {
    throw new Error('canvasFit: the canvas has no 2d context');
  }
  const box = size(canvas);
  const ratio = pixelRatio();
  const fit = signal<CanvasFit>({ ctx, width: 0, height: 0, dpr: ratio.peek() });
  effect(() => {
    const { width, height } = box.value;
    const dpr = ratio.value;
    const last = fit.peek();
    const same = width === last.width && height === last.height && dpr === last.dpr;
    if (width === 0 || height === 0 || same) {
      return;
    }
    const next = { ctx, width, height, dpr };
    resizeBitmap(canvas, next);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    fit.value = next;
  });
  return computed(() => fit.value);
};
