import type { Routes } from '@reely/dommy/router';
import { isInstanceOf, noop } from '@reely/utils';
import type { Nullable } from '@reely/utils';

import { textsLoaded } from '../i18n/localized';
import { pageEnd, pageStart } from './head.html';
import { russianFaces } from './language.faces';
import { painted } from './painted';

const focusable = 'a[href], button, summary, input, textarea, select, [tabindex]';

const isMark = (node: Node, text: string): boolean => node.nodeType === Node.COMMENT_NODE && node.textContent === text;

// the reader is not held back any more: the page is shown, and its controls work
const release = (): void => {
  const { dataset } = document.documentElement;
  delete dataset['pending'];
  delete dataset['starting'];
};

/**
 * The page the file of `body` came with, or nothing: the call takes it away, once, just before the app puts
 * its own page in the same place, so nothing is painted between. Focus and scroll stay where they were.
 */
export const staticPage = (body: HTMLElement): Nullable<VoidFunction> => {
  const nodes = [...body.childNodes];
  const from = nodes.findIndex((node) => isMark(node, pageStart));
  const to = nodes.findIndex((node) => isMark(node, pageEnd));
  if (from < 0 || to < from) {
    return null;
  }
  let shown = nodes.slice(from, to + 1);
  return (): void => {
    if (shown.length === 0) {
      return;
    }
    const active = document.activeElement;
    const held = shown
      .flatMap((node) =>
        isInstanceOf(Element, node)
          ? [node, ...node.querySelectorAll('*')].filter((each) => each.matches(focusable))
          : []
      )
      .findIndex((element) => element === active);
    // the document never gets shorter on the way, or the browser would move the reader up
    const height = body.style.minHeight;
    body.style.minHeight = `${body.scrollHeight}px`;
    shown.forEach((node) => node.parentNode?.removeChild(node));
    shown = [];
    release();
    // the app's page is in by then, and so is what it was waiting a turn for
    setTimeout(() => {
      body.style.minHeight = height;
      const same = held < 0 ? null : body.querySelectorAll(focusable)[held];
      isInstanceOf(HTMLElement, same) && same.focus({ preventScroll: true });
    });
  };
};

/** How the app takes over from the page the file of `body` came with, if it came with one. */
export interface Handover {
  /** `routes`, each page of which takes the file's place as it is rendered. */
  readonly routes: Routes;
  /** Takes the file's page away for what is shown instead of a route's page, a failure. */
  readonly takeOver: VoidFunction;
  /**
   * Loads the chunk and the words of the page at `address`, so that the app mounts and shows it at once, and lets
   * the file's page be painted first.
   */
  readonly ready: (address: string) => Promise<void>;
}

export const handover = (body: HTMLElement, routes: Routes): Handover => {
  const shown = staticPage(body);
  const takeOver = shown ?? release;
  return {
    takeOver,
    routes: async (address): Promise<Awaited<ReturnType<Routes>>> => {
      const page = await routes(address);
      return (
        page &&
        ((): ReturnType<typeof page> => {
          takeOver();
          return page();
        })
      );
    },
    ready: async (address): Promise<void> => {
      // a page held for another language has nothing to paint
      const held = 'pending' in document.documentElement.dataset;
      const onScreen = shown && !held ? painted() : undefined;
      // opened at a place, such a page is first seen there: text in faces that came later would push it away
      const faces = held && location.hash !== '' ? russianFaces() : undefined;
      // a page that does not load is the router's to say
      await Promise.resolve(routes(address)).then(noop, noop).then(textsLoaded);
      await onScreen;
      await faces;
    },
  };
};
