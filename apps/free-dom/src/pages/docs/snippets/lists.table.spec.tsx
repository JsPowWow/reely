import { mount } from '@reely/dommy';

import { orders, OrderTable } from './lists.table';

describe('the table of the keyed lists page', () => {
  it('keeps its rows in `tbody`, updating a kept one in place', () => {
    const host = document.createElement('div');
    orders.value = [{ id: '1', customer: 'Ann', total: 10 }];
    const dispose = mount(host, () => <OrderTable />);
    const [row] = host.querySelectorAll('tbody > tr');

    orders.value = [
      { id: '2', customer: 'Bob', total: 5 },
      { id: '1', customer: 'Ann', total: 12 },
    ];
    const rows = Array.from(host.querySelectorAll('tbody > tr'));

    expect(rows.map((each) => each.textContent)).toEqual(['Bob5', 'Ann12']);
    expect(rows[1]).toBe(row);
    dispose();
  });
});
