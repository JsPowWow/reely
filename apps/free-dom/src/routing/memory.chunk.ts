import { chunk } from './page.chunks';

// with its listings, which the file the build writes holds: the page must not come back without them
export const memoryChunk = chunk(async () => {
  const [page] = await Promise.all([
    import('../pages/games/memory.page'),
    import('../pages/games/memory/memory.sources'),
  ]);
  return page;
});
