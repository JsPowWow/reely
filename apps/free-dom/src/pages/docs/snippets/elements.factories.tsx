import { div, input, label, option, select, signal } from '@reely/dommy';

export const size = signal('L');
export const gift = signal(false);

export const withJsx = (): Node => (
  <div>
    <label>
      Size
      <select
        value={size}
        onChange={(event) => (size.value = event.currentTarget.value)}
      >
        <option value='M'>Medium</option>
        <option value='L'>Large</option>
      </select>
    </label>
    <label>
      <input
        type='checkbox'
        checked={gift}
        onChange={(event) => (gift.value = event.currentTarget.checked)}
      />
      Gift wrap
    </label>
  </div>
);

export const withFactories = (): Node =>
  div(
    label(
      'Size',
      select(
        {
          value: size,
          onChange: (event) => (size.value = event.currentTarget.value),
        },
        option({ value: 'M' }, 'Medium'),
        option({ value: 'L' }, 'Large')
      )
    ),
    label(
      input({
        type: 'checkbox',
        checked: gift,
        onChange: (event) => (gift.value = event.currentTarget.checked),
      }),
      'Gift wrap'
    )
  );
