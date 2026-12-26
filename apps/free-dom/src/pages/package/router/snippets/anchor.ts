import { defineRoutes } from '@reely/router';

const loadHistory = (id: string): Promise<readonly string[]> =>
  fetch(`/api/orders/${id}/history`).then((response) => response.json());

const orderPage = (id: string, events: readonly string[]): Node => {
  const page = document.createElement('main');
  const heading = document.createElement('h2');
  heading.id = 'history';
  heading.textContent = `Order ${id}: history`;
  const list = document.createElement('ul');
  list.append(
    ...events.map((event) => {
      const item = document.createElement('li');
      item.textContent = event;
      return item;
    })
  );
  page.append(heading, list);
  return page;
};

export const routes = defineRoutes({
  // the data is in before the page is shown, so the router finds `#history` in it
  '/orders/:id': async ({ id }) => {
    const events = await loadHistory(id);
    return (): Node => orderPage(id, events);
  },
});
