import { defineRoutes } from '@reely/dommy/router';
import type { Page } from '@reely/dommy/router';

const loadHistory = (id: string): Promise<readonly string[]> =>
  fetch(`/api/orders/${id}/history`).then((response) => response.json());

export const routes = defineRoutes({
  // the data is in before the page is shown, so the router finds `#history` in it
  '/orders/:id': async ({ id }): Promise<Page> => {
    const events = await loadHistory(id);
    return (): Node => (
      <main>
        <h1>Order {id}</h1>
        <h2 id='history'>History</h2>
        <ul>
          {events.map((event) => (
            <li>{event}</li>
          ))}
        </ul>
      </main>
    );
  },
});
