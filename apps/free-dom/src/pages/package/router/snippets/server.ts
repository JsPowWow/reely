/// <reference types="node" />
import { createServer } from 'node:http';

import { defineRoutes, href } from '@reely/router';

import { paths } from './paths';

const users = new Map([['1', 'Ana']]);

interface Reply {
  status: number;
  body: string;
}

const reply = (status: number, body: unknown): Reply => ({ status, body: JSON.stringify(body) });

const routes = defineRoutes({
  // an unknown id returns nothing, so the next route is tried
  [paths.user]: ({ id }) => {
    const name = users.get(id);
    return name === undefined ? undefined : reply(200, { name, self: href(paths.user, { id }) });
  },
  [paths.rest]: () => reply(404, { error: 'not found' }),
});

createServer(async (request, response) => {
  const answer = (await routes(request.url ?? '/')) ?? reply(404, { error: 'not found' });
  response.writeHead(answer.status, { 'content-type': 'application/json' }).end(answer.body);
}).listen(3000);
