import type { NavigateOptions } from './router.navigate';

/** What `show` returns: the element a page is shown in, or the nodes it put on screen. */
export type Shown = Node | readonly Node[];

/**
 * Where a router's addresses come from and how it moves between them: the browser's history, or
 * `memoryHistory` for a router inside a part of the page.
 */
export interface RouterHistory {
  /** The address now. */
  url: () => URL;
  /** The path of the page shown, read like a signal. */
  path: () => string;
  /** The query of that page's address, settings included, read like a signal. */
  query: () => URLSearchParams;
  /** Whether the next page is loading, read like a signal. */
  loading: () => boolean;
  /** The router says a page for the address now starts loading, or that loading is over. */
  loads: (loading: boolean) => void;
  /** Goes to an address, as a click on a link to it does. */
  navigate: (to: string | URL, options?: NavigateOptions) => void;
  /** Calls `moved` after each move until the stop it returns. */
  follow: (moved: () => void) => () => void;
  /**
   * Takes the path and query of the address now: for the page about to be shown, which reads them while
   * it renders, and after each move that stays on the page shown.
   */
  showing: () => void;
  /** Brings the reader to the page just shown; `moved` is false for the first page. */
  arrive: (shown: Shown, moved: boolean) => void;
}

/**
 * The address of a page: its path and query, a new query being a new page and a new place on it not;
 * the settings in `keep` are no part of it.
 */
export const pageAddress = (
  { pathname, search }: URL | Location | HTMLAnchorElement,
  keep: readonly string[] = []
): string => {
  if (keep.length === 0) {
    return `${pathname}${search}`;
  }
  const query = new URLSearchParams(search);
  keep.forEach((name) => query.delete(name));
  const rest = query.toString();
  return rest === '' ? pathname : `${pathname}?${rest}`;
};

/** Any address parses against it where only its path and query matter, never its origin. */
export const anyOrigin = 'https://reely.invalid';

/**
 * An address read as a path with its query, so a leading `//` names no host (a full http URL keeps its
 * own); undefined for a full URL that cannot be read.
 */
export const addressUrl = (address: string): URL | undefined => {
  // appended to the origin, not resolved against it: resolving reads `//evil.example` as a host
  const full = /^https?:\/\//i.test(address) ? address : `${anyOrigin}/${address.replace(/^\//, '')}`;
  try {
    return new URL(full);
  } catch {
    return undefined;
  }
};
