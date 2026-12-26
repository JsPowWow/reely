import { For, signal } from '@reely/dommy';

interface Order {
  id: string;
  customer: string;
  total: number;
}

export const orders = signal<readonly Order[]>([]);

// `For` goes inside `<tbody>`: its rows are the `<tr>`s.
export const OrderTable = (): Node => (
  <table>
    <thead>
      <tr>
        <th scope='col'>Customer</th>
        <th scope='col'>Total</th>
      </tr>
    </thead>
    <tbody>
      <For each={orders} by={(order) => order.id}>
        {(order) => (
          <tr>
            <td>{() => order().customer}</td>
            <td>{() => order().total}</td>
          </tr>
        )}
      </For>
    </tbody>
  </table>
);
