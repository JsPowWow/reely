import { computed, For } from '@reely/dommy';
import {
  currentQuery,
  defineRoutes,
  navigate,
  Router,
} from '@reely/dommy/router';

const products = ['Desk lamp', 'Floor lamp', 'Oak chair'];

const Products = (): Node => {
  const words = (): string => currentQuery().get('q') ?? '';
  const found = computed(() =>
    products.filter((name) =>
      name.toLowerCase().includes(words().toLowerCase())
    )
  );
  // `replace`: one history entry for the whole search, not one for each letter
  const search = (value: string): void => {
    const address = new URL(location.href);
    address.searchParams.set('q', value);
    navigate(address, { replace: true });
  };

  return (
    <main>
      <h1>Products</h1>
      <input
        type='search'
        aria={{ ariaLabel: 'Search' }}
        value={words}
        onInput={(event) => search(event.currentTarget.value)}
      />
      <ul>
        <For each={found} by={(name) => name}>
          {(name) => <li>{name}</li>}
        </For>
      </ul>
    </main>
  );
};

const routes = defineRoutes({ '/': () => Products });

export const App = (): Node => (
  <>
    <nav>
      {/* a kept `q` rides on every link; naming it empty drops it */}
      <a href='/?q='>All products</a>
    </nav>
    {/* `q` is a setting, not a page: typing keeps the page and the focus */}
    <Router
      routes={routes}
      keep={['q']}
      catch={(error) => <p role='alert'>{error.message}</p>}
    />
  </>
);
