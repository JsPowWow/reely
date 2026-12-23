import { Either, hasProperty, toErrorWithMessage } from '@reely/utils';

const key = 'reely.reloaded';

interface Recovery {
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  reload: VoidFunction;
}

/**
 * A tab opened before a deploy asks for chunks that are gone: reload it, once for each failure, so a chunk
 * that stays broken never loops. Vite reports every failed dynamic import as `vite:preloadError`.
 */
export const reloadOnStaleChunk = (target: EventTarget, { storage, reload }: Recovery): void => {
  target.addEventListener('vite:preloadError', (event) => {
    // the message names the chunk, where the browser says which
    const failure = toErrorWithMessage(hasProperty('payload', event) ? event.payload : event).message;
    const fresh = Either.tryCatch(() => {
      if (storage.getItem(key) === failure) {
        return false;
      }
      storage.setItem(key, failure);
      return true;
    }).getOrElse(false);
    fresh && navigator.onLine && reload();
  });
};
