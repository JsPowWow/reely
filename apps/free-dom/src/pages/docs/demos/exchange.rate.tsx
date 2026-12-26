import { Await, Keyed, Show, signal } from '@reely/dommy';

import { say, t } from '../../../demo/demo.words';

import css from './demos.module.css';

/** How long the bank takes to answer, in milliseconds of the page; the rates are made up. */
export const quoteDelay = 900;

const rates = [1.084, 1.086, 1.083, 1.089];

// the bank answers a request later: with the rate, or, on
// the third request, with a failure
const askBank = (request: number): Promise<number> =>
  new Promise((resolve, reject) => {
    setTimeout(() => {
      if (request === 3) {
        reject(new Error(say('The bank timed out. Refresh again.')));
      } else {
        resolve(rates[(request - 1) % rates.length] ?? 0);
      }
    }, quoteDelay);
  });

// `Await` shows the fallback while the bank answers, then
// the rate or the failure; a newer request drops the older
// one. With `reload='keep'` a refresh leaves the last rate
// up until the next answer comes.
export const ExchangeRate = (): Node => {
  const request = signal(0);
  const keep = signal(false);

  return (
    <div className={css.row}>
      <Show
        when={() => request.value > 0}
        fallback={() => (
          <p className={css.pending}>{t('EUR to USD: not loaded yet')}</p>
        )}
      >
        {() => (
          <Keyed value={keep}>
            {(keeping) => (
              <Await
                promise={() => askBank(request.value)}
                reload={keeping ? 'keep' : 'fallback'}
                fallback={() => (
                  <p className={css.pending}>{t('Asking the bank…')}</p>
                )}
                catch={(error) => <p className={css.failed}>{error.message}</p>}
              >
                {(rate) => (
                  <p className={css.plate}>1 EUR = {rate.toFixed(3)} USD</p>
                )}
              </Await>
            )}
          </Keyed>
        )}
      </Show>
      <button onClick={() => (request.value += 1)}>
        {t('Refresh the rate')}
      </button>
      <label className={css.check}>
        <input
          type='checkbox'
          checked={keep}
          onChange={(event) => (keep.value = event.currentTarget.checked)}
        />
        {t('Keep the last rate while refreshing')}
      </label>
    </div>
  );
};
