// @vitest-environment jsdom
import { afterEach, expect, test, vi } from 'vitest';

import { mount } from '@reely/dommy';

import { App } from './products.search';

afterEach(() => {
  vi.restoreAllMocks();
  history.replaceState(null, '', '/');
});

test('the address holds the search, and typing keeps the page', async () => {
  // jsdom only says that it cannot scroll
  vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  history.replaceState(null, '', '/?q=desk');
  const host = document.body.appendChild(document.createElement('div'));
  const dispose = mount(host, () => <App />);
  const found = (): string[] => Array.from(host.querySelectorAll('li'), (item) => item.textContent ?? '');
  // a route answers with a promise, so wait for the first page
  await vi.waitFor(() => expect(found()).toEqual(['Desk lamp']));

  const input = host.querySelector('input');
  if (input === null) {
    throw new Error('No search field');
  }
  input.value = 'oak';
  input.dispatchEvent(new Event('input'));

  expect(location.search).toBe('?q=oak');
  expect(found()).toEqual(['Oak chair']);
  expect(host.querySelector('input')).toBe(input);
  // the link that names `q` empty drops it
  expect(host.querySelector('a')?.getAttribute('href')).toBe('/?q=');
  dispose();
  host.remove();
});
