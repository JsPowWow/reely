import {
  Show,
  canvas,
  computed,
  effect,
  onCleanup,
  signal,
} from '@reely/dommy';

import { say, t } from '../../../../demo/demo.words';

import css from '../demos.module.css';

const Track = (): Node => {
  const road = canvas({ width: 320, height: 24, className: css.road });
  const pen = road.getContext('2d');
  const distance = signal(0);
  const laps = computed(() => Math.floor(distance.value / road.width));

  // #region focus
  effect(() => {
    if (!pen) return;
    pen.clearRect(0, 0, road.width, road.height);
    pen.fillStyle = '#f5c518';
    pen.fillRect(distance.value % road.width, 4, 16, 16);
  });

  let start: number | undefined;
  let frame = requestAnimationFrame(function tick(now) {
    start ??= now;
    distance.value = (now - start) / 6;
    frame = requestAnimationFrame(tick);
  });
  onCleanup(() => cancelAnimationFrame(frame));
  // #endregion

  return (
    <div className={css.slot}>
      {road}
      <p>
        {t('Laps:')} <output data-laps>{laps}</output>
      </p>
    </div>
  );
};

export const CanvasRace = (): Node => {
  const racing = signal(false);

  return (
    <div className={css.row}>
      <button onClick={() => (racing.value = !racing.value)}>
        {() => say(racing.value ? 'Stop' : 'Start')}
      </button>
      <Show when={racing}>{() => <Track />}</Show>
    </div>
  );
};
