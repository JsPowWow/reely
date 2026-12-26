import { chunk } from './page.chunks';

// with its listings, in a chunk of their own: listings that came after the page was shown would push away the
// place a link, a reload or the way back had brought the reader to
export const memoryChunk = chunk(async () => {
  const [{ MemoryPage }, sources] = await Promise.all([
    import('../pages/games/memory.page'),
    import('../pages/games/memory/memory.sources'),
  ]);
  return { MemoryPage, sources };
});
