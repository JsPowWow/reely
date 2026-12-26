import type { IncomingMessage, ServerResponse } from 'node:http';

type Handler = (request: Pick<IncomingMessage, 'url'>, response: ServerResponse) => Promise<void>;

const served = vi.hoisted(() => ({ handlers: [] as unknown[] }));

vi.mock('node:http', () => ({
  createServer: (handler: unknown) => {
    served.handlers.push(handler);
    return { listen: () => undefined };
  },
}));

const ask = async (url: string): Promise<[number, string]> => {
  await import('./server');
  let answered: [number, string] = [0, ''];
  const response = {
    writeHead: (status: number, headers?: Record<string, string>) => {
      answered = [status, headers?.['content-type'] ?? ''];
      return response;
    },
    end: () => response,
  };
  await (served.handlers[0] as Handler)({ url }, response as unknown as ServerResponse);
  return answered;
};

describe('the server snippet', () => {
  it.each([
    ['/api/users/1', 200, 'application/json'],
    ['/api/users/2', 404, 'application/json'],
    ['/api/userz/1', 404, 'application/json'],
    ['/api/users/1/extra', 404, 'application/json'],
    ['/users/1', 200, 'text/html'],
    ['/users/2', 404, 'text/html'],
    ['/about', 200, 'text/html'],
  ])('answers %s with %i %s', async (url, status, type) => {
    expect(await ask(url)).toEqual([status, type]);
  });
});
