import { For, Keyed, signal } from '@reely/dommy';

import { t, type DemoWord } from '../../../demo/demo.words';

import css from './demos.module.css';

interface Run {
  id: string;
  attempt: number;
  steps: readonly DemoWord[];
}

const stepChips = (steps: readonly DemoWord[]): Node[] =>
  steps.map((step) => <span className={css.chip}>{t(step)}</span>);

// `For` keeps the row of a key; `Keyed` rebuilds the part
// of it that was made from the item object.
export const PipelineRuns = (): Node => {
  const runs = signal<readonly Run[]>([
    { id: 'web', attempt: 1, steps: ['lint passed', 'test failed'] },
    { id: 'api', attempt: 1, steps: ['build passed'] },
  ]);
  // a re-run is a new object under the same id; the other
  // runs stay the objects they were
  const rerun = (): void => {
    runs.value = runs.value.map((run) =>
      run.id === 'web'
        ? {
            ...run,
            attempt: run.attempt + 1,
            steps: ['lint passed', 'test passed', 'deploy passed'],
          }
        : run
    );
  };

  return (
    <div className={css.row}>
      <ul className={css.runs}>
        <For each={runs} by={(run) => run.id}>
          {(run) => (
            // #region focus
            <li className={css.run}>
              <b>{() => run().id}</b>
              <span>
                {t('attempt')} {() => run().attempt}
              </span>
              <p className={css.steps} data-part='once'>
                {t('Built once:')} {stepChips(run().steps)}
              </p>
              <p className={css.steps} data-part='keyed'>
                {t('Keyed:')}{' '}
                <Keyed value={run}>{(now) => stepChips(now.steps)}</Keyed>
              </p>
            </li>
            // #endregion
          )}
        </For>
      </ul>
      <button onClick={rerun}>{t('Re-run web')}</button>
    </div>
  );
};
