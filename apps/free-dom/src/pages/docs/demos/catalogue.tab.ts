import { memoryHistory } from '@reely/dommy/router';
import type { RouterHistory, Shown } from '@reely/dommy/router';
import { isInstanceOf, isNil } from '@reely/utils';
import type { Nullable } from '@reely/utils';

interface Entry {
  url: URL;
  top: number;
}

/**
 * A browser tab in miniature, for a demo: `memoryHistory` with what it leaves out and the browser's
 * history does, a way back, the scroll of each page left and the `#place` of a new one.
 */
export const tabHistory = (
  start: string
): { history: RouterHistory; back: () => void } => {
  const memory = memoryHistory(start);
  const left: Entry[] = [];
  // the element the pages are shown in, and the address of the one in it
  let box: Nullable<HTMLElement>;
  let onScreen = '';
  // where the page gone back to was scrolled
  let top: Nullable<number>;

  const arrive = (shown: Shown, moved: boolean): void => {
    memory.arrive(shown, moved);
    const [first] = isInstanceOf(Node, shown) ? [shown] : shown;
    box = first?.parentElement;
    const { href, hash } = memory.url();
    onScreen = href;
    if (!moved || isNil(box)) {
      return;
    }
    const place = Array.from(box.querySelectorAll<HTMLElement>('[id]')).find(
      (each) => `#${each.id}` === hash
    );
    if (!isNil(top)) {
      box.scrollTop = top;
    } else if (place) {
      box.scrollTop +=
        place.getBoundingClientRect().top - box.getBoundingClientRect().top;
    } else {
      box.scrollTop = 0;
    }
    top = null;
    if (place) {
      place.tabIndex = -1;
      place.focus({ preventScroll: true });
    }
  };

  return {
    history: {
      ...memory,
      arrive,
      navigate: (to): void => {
        const from = memory.url();
        const url = new URL(to, from);
        if (url.href !== from.href) {
          left.push({
            url: from,
            top: from.href === onScreen ? (box?.scrollTop ?? 0) : 0,
          });
        }
        top = null;
        memory.navigate(url);
      },
    },
    back: (): void => {
      const entry = left.pop();
      if (entry) {
        top = entry.top;
        memory.navigate(entry.url);
      }
    },
  };
};
