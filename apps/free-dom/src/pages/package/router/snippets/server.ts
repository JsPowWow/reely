/// <reference types="node" />
import { createServer } from 'node:http';

import { defineRoutes, href } from '@reely/router';

import { paths } from './paths';

const users = new Map([['1', 'Ana']]);
const index = '<!doctype html><main></main><script type="module" src="/main.js"></script>';

interface Reply {
  status: number;
  type: string;
  body: string;
}

const html = (status: number): Reply => ({ status, type: 'text/html', body: index });
const json = (status: number, data: unknown): Reply => ({
  status,
  type: 'application/json',
  body: JSON.stringify(data),
});

// #region focus
const routes = defineRoutes({
  [paths.apiUser]: ({ id }) => {
    const name = users.get(id);
    return name === undefined ? json(404, {}) : json(200, { name, page: href(paths.user, { id }) });
  },
  // a mistyped API path gets JSON, not the app's page with 200
  '/api/*rest': () => json(404, {}),
  // the browser's page: index.html, with a true 404 for a user there is not
  [paths.user]: ({ id }) => html(users.has(id) ? 200 : 404),
  // any other path is left to the browser's routes
  '/*rest': () => html(200),
});
// #endregion

createServer(async (request, response) => {
  try {
    const reply = (await routes(request.url ?? '/')) ?? html(404);
    response.writeHead(reply.status, { 'content-type': reply.type }).end(reply.body);
  } catch {
    response.writeHead(500).end();
  }
}).listen(3000);
