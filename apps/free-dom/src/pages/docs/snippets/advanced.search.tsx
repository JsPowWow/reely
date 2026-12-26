import { Await, effect, onCleanup, signal } from '@reely/dommy';
import { later } from '@reely/dommy-kit';

type Find = (query: string, abort: AbortSignal) => Promise<string>;

export const Search = ({ find }: { find: Find }): Node => {
  const typed = signal('');
  const query = signal('');
  effect(() => {
    const text = typed.value; // a new keystroke cancels the earlier wait
    later(300, () => (query.value = text));
  });
  const load = (): Promise<string> => {
    const request = new AbortController();
    onCleanup(() => request.abort()); // a newer query drops this one
    const text = query.value;
    return text === '' ? Promise.resolve('') : find(text, request.signal);
  };
  return (
    <div>
      <input
        type='search'
        aria={{ ariaLabel: 'Search' }}
        onInput={(event) => (typed.value = event.currentTarget.value)}
      />
      <Await promise={load} reload='keep' catch={(error) => error.message}>
        {(found) => <p>{found}</p>}
      </Await>
    </div>
  );
};
