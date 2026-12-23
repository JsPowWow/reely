import { retry } from '@reely/async';
import { For, onCleanup, signal } from '@reely/dommy';

import { say, t } from '../../../demo/demo.words';
import css from '../../../demo/examples.module.css';

import own from './demos.module.css';

interface Rates {
  USD: number;
  GBP: number;
}

const wait = (ms: number, cancel: AbortSignal): Promise<void> =>
  new Promise((done) => {
    const timer = setTimeout(done, ms);
    cancel.addEventListener('abort', () => clearTimeout(timer));
  });

// a rates API on a bad day: the first call fails, the second hangs
const fetchRates = async (
  attempt: number,
  cancel: AbortSignal
): Promise<Rates> => {
  await wait(attempt === 1 ? 60_000 : 300, cancel);
  if (attempt === 0) {
    throw new Error('HTTP 503');
  }
  return { USD: 1.08, GBP: 0.85 };
};

// `retry` waits longer before each next attempt, cuts one
// that runs past `timeout`, and stops when the page is left.
export const RatesRetry = (): Node => {
  const retries = signal<
    readonly { attempt: number; message: string; next: number }[]
  >([]);
  const rates = signal<() => string>(() => '');
  const loading = signal(false);
  const leaving = new AbortController();
  onCleanup(() => leaving.abort());

  const load = async (): Promise<void> => {
    loading.value = true;
    retries.value = [];
    rates.value = t('Loading…');
    try {
      const { USD, GBP } = await retry(fetchRates, {
        delay: 500,
        timeout: 1500,
        signal: leaving.signal,
        onRetry: (error, attempt, next) => {
          retries.value = [
            ...retries.value,
            { attempt, message: error.message, next },
          ];
        },
      });
      rates.value = (): string => `1 EUR = ${USD} USD = ${GBP} GBP`;
    } catch {
      rates.value = t('No rates today');
    } finally {
      loading.value = false;
    }
  };

  return (
    <div className={css.stack}>
      <button
        type='button'
        className={css.solid}
        disabled={loading}
        onClick={() => void load()}
      >
        {t('Load the rates')}
      </button>
      <ul className={own.ticker}>
        <For each={retries} by={(line) => line.attempt}>
          {(line) => (
            <li>
              {() =>
                say('Attempt {attempt}: {message}, retrying in {next} ms', {
                  attempt: line().attempt + 1,
                  message: line().message,
                  next: line().next,
                })
              }
            </li>
          )}
        </For>
      </ul>
      <p className={css.note}>{() => rates.value()}</p>
    </div>
  );
};
