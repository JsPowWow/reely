import { canvasFit } from '@reely/dommy-kit';
import { effect, signal } from '@reely/signals';

const lap = signal(0.25); // how far round the car is, 0 to 1

const track = document.createElement('canvas');
track.style.cssText = 'display: block; width: 100%; height: 40px';
document.body.append(track);

// `ctx` is the 2d context; `width` and `height` are CSS pixels
const fit = canvasFit(track);

// draws again on every new fit (a resize, another screen) and every new `lap`
effect(() => {
  const { ctx, width, height } = fit.value;
  ctx.clearRect(0, 0, width, height);
  ctx.fillRect(lap.value * (width - 8), height / 2 - 4, 8, 8);
});

track.addEventListener('click', () => (lap.value = (lap.value + 0.1) % 1));
