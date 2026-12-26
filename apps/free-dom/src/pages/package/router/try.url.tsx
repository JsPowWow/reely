import { effect, Keyed, signal } from '@reely/dommy';

import { Prose } from '../../../site/prose';
import { routerText } from './router.text';
import { tryAddress, tryPatterns } from './try.routes';

import css from './router.page.module.css';

import type { Attempt } from './try.routes';

const ready = ['/inbox/42', '/products/lamp', '/products/sofa', '/files/work/2026%20plan.pdf'];

const printed = (params: Readonly<Record<string, string>>): string => {
  const entries = Object.entries(params).map(([name, value]) => `${name}: '${value}'`);
  return entries.length === 0 ? '{}' : `{ ${entries.join(', ')} }`;
};

/** Type a path, see which pattern of a real table answers it, and with what. */
export const TryUrl = (): Node => {
  const address = signal('/inbox/42');
  const attempt = signal<Attempt | undefined>(undefined);
  effect(() => {
    const typed = address.value;
    void tryAddress(typed).then((found) => {
      // a later keystroke has its own answer on the way
      if (address.peek() === typed) {
        attempt.value = found;
      }
    });
  });
  const text = (): ReturnType<typeof routerText>['tryIt'] => routerText().tryIt;

  return (
    <div className={css.tryBox}>
      <h3 id='try-title'>{() => text().title}</h3>
      <label htmlFor='try-address'>{() => text().label}</label>
      <input
        id='try-address'
        type='text'
        autocomplete='off'
        spellcheck={false}
        value={() => address.value}
        onInput={(event) => (address.value = event.currentTarget.value)}
      />
      <div className={css.ready} role='group' aria={{ ariaLabel: () => text().ready }}>
        {ready.map((each) => (
          <button type='button' onClick={() => (address.value = each)}>
            <code>{each}</code>
          </button>
        ))}
      </div>
      <ol className={css.tried}>
        {tryPatterns.map((pattern) => (
          <li data-pattern={pattern} data-status={() => attempt.value?.statuses[pattern] ?? 'unreached'}>
            <code>{pattern}</code>
            <span>
              <Prose text={() => text()[attempt.value?.statuses[pattern] ?? 'unreached']} />
            </span>
          </li>
        ))}
      </ol>
      <p role='status' className={css.result}>
        <Keyed value={() => attempt.value}>
          {(found) => {
            if (found === undefined) {
              return '';
            }
            if (found.params === null) {
              return <Prose text={() => text().nothing} />;
            }
            return (
              <>
                {() => text().result} <code>{printed(found.params)}</code>
              </>
            );
          }}
        </Keyed>
      </p>
    </div>
  );
};
