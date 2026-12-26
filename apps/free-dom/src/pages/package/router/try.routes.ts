import { defineRoutes } from '@reely/router';

/** The patterns of the try-it table, in the order they are tried. */
export const tryPatterns = ['/', '/files/*path', '/products/:slug', '/:folder/:id', '/*rest'] as const;

export type TryPattern = (typeof tryPatterns)[number];

type Params = Readonly<Record<string, string>>;

interface Found {
  pattern: TryPattern;
  params: Params;
}

export type Status = 'answered' | 'passed' | 'mismatch' | 'unreached';

export interface Attempt {
  statuses: Readonly<Record<TryPattern, Status>>;
  /** The params of the route that answered, or `null` when none did. */
  params: Readonly<Record<string, string>> | null;
}

// a catalogue of two and two folders: any other name passes on
const products = new Set(['lamp', 'chair']);
const folders = new Set(['inbox', 'sent']);

/** What a real table of routes does with `address`, pattern by pattern. */
export const tryAddress = async (address: string): Promise<Attempt> => {
  const passed = new Set<TryPattern>();
  const answer =
    (pattern: TryPattern, knows: (params: Params) => boolean = (): boolean => true) =>
    (params: Params): Found | undefined => {
      if (!knows(params)) {
        passed.add(pattern);
        return undefined;
      }
      return { pattern, params };
    };
  const routes = defineRoutes({
    '/': answer('/'),
    '/files/*path': answer('/files/*path'),
    '/products/:slug': answer('/products/:slug', ({ slug }) => products.has(slug ?? '')),
    '/:folder/:id': answer('/:folder/:id', ({ folder }) => folders.has(folder ?? '')),
    '/*rest': answer('/*rest'),
  });
  const found = await routes(address);
  const winner = found ? tryPatterns.indexOf(found.pattern) : tryPatterns.length;
  const statusOf = (pattern: TryPattern, index: number): Status => {
    if (index === winner) {
      return 'answered';
    }
    if (passed.has(pattern)) {
      return 'passed';
    }
    return index < winner ? 'mismatch' : 'unreached';
  };
  const statuses = {
    '/': statusOf('/', 0),
    '/files/*path': statusOf('/files/*path', 1),
    '/products/:slug': statusOf('/products/:slug', 2),
    '/:folder/:id': statusOf('/:folder/:id', 3),
    '/*rest': statusOf('/*rest', 4),
  };
  return { statuses, params: found?.params ?? null };
};
