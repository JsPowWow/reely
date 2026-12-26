import { currentQuery, defineRoutes, navigate, startRouter } from '@reely/router';
import { effect } from '@reely/signals';

const products = ['Desk lamp', 'Floor lamp', 'Oak chair'];
const main = document.body;

const searchPage = (): Node => {
  const input = Object.assign(document.createElement('input'), { type: 'search', ariaLabel: 'Search' });
  const results = document.createElement('p');
  // #region focus
  // `replace`: one history entry for the whole search, not one for each letter
  input.addEventListener('input', () =>
    navigate(`/search?${new URLSearchParams({ q: input.value })}`, { replace: true })
  );
  effect(() => {
    const words = currentQuery().get('q') ?? '';
    input.value = words;
    results.textContent = products.filter((name) => name.toLowerCase().includes(words.toLowerCase())).join(', ');
  });
  const page = document.createElement('section');
  page.append(input, results);
  return page;
};

// open /search
startRouter(defineRoutes({ '/search': () => searchPage }), {
  // `q` is a setting, not a page: typing keeps this page, its field and the focus in it
  keep: ['q'],
  // #endregion
  show: (page) => {
    main.replaceChildren(page());
    return main;
  },
  fail: (error) => (): Node => document.createTextNode(error.message),
});
