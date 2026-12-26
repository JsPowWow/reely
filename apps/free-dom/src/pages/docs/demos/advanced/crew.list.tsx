import { For, signal } from '@reely/dommy';

import { say, t } from '../../../../demo/demo.words';

import css from '../todo/todo.module.css';

export const CrewList = (): Node => {
  const cars = signal<readonly string[]>(['Comet', 'Falcon']);
  const gone = signal('');
  let list: HTMLUListElement | undefined;

  const remove = (car: string, button: Element): void => {
    const row = button.closest('li');
    const near = row?.nextElementSibling ?? row?.previousElementSibling;
    cars.value = cars.value.filter((other) => other !== car);
    gone.value = car;
    // the list is written by now, so the focus has its new place
    (near?.querySelector('button') ?? list)?.focus();
  };

  return (
    <div className={css.row}>
      <ul
        className={css.list}
        tabIndex={-1}
        aria={{ ariaLabel: t('Cars') }}
        elementRef={(element) => (list = element)}
      >
        <For each={cars} by={(car) => car}>
          {(item) => {
            const car = item();
            return (
              <li className={css.item}>
                {car}
                <button
                  type='button'
                  aria={{
                    ariaLabel: () => say('Remove {title}', { title: car }),
                  }}
                  onClick={(event) => remove(car, event.currentTarget)}
                >
                  {t('Remove')}
                </button>
              </li>
            );
          }}
        </For>
      </ul>
      {/* on the page before there is anything to say */}
      <p className={css.status} role='status'>
        {() =>
          gone.value === '' ? '' : say('{title} removed', { title: gone.value })
        }
      </p>
    </div>
  );
};
