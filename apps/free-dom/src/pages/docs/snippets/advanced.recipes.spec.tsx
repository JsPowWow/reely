import { mount } from '@reely/dommy';
import { subscriberCount } from '@reely/signals/testing';

describe('the listings of the advanced topics on owners and the recipes', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
    localStorage.clear();
  });

  it('releases the timer and the binding of a scoreboard with its dispose', async () => {
    vi.useFakeTimers();
    const { lap, openScoreboard } = await import('./advanced.owner');
    const close = openScoreboard(document.body);
    vi.advanceTimersByTime(60_000);
    const shown = document.body.textContent;

    close();

    expect(shown).toBe('Lap 2');
    expect(subscriberCount(lap)).toBe(0);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('builds a price for each place that shows it', async () => {
    const { Price, onSale } = await import('./advanced.nodes');
    const host = document.createElement('p');
    mount(host, () => [Price(), Price()]);

    onSale.value = true;

    expect(host.querySelectorAll('mark')).toHaveLength(2);
  });

  it('unsubscribes a widget the host page wipes with innerHTML', async () => {
    const { visitors } = await import('./advanced.widget');
    document.body.innerHTML = '<visitor-count></visitor-count>';
    const shown = document.querySelector('visitor-count')?.shadowRoot?.querySelector('p')?.textContent;
    const listening = subscriberCount(visitors);

    document.body.innerHTML = '';

    expect(shown).toBe('Visitors: 0');
    expect(listening).toBe(1);
    expect(subscriberCount(visitors)).toBe(0);
  });

  it('keeps a cart as plain data', async () => {
    const { addItem } = await import('./advanced.persisted');

    addItem('Coffee');

    expect(localStorage.getItem('cart')).toBe('[{"item":"Tea","count":1},{"item":"Coffee","count":1}]');
  });

  it('asks once the typing stops, and aborts the replaced request', async () => {
    vi.useFakeTimers();
    const { Search } = await import('./advanced.search');
    const asked: [string, AbortSignal][] = [];
    const find = (query: string, abort: AbortSignal): Promise<string> => {
      asked.push([query, abort]);
      return new Promise(() => undefined);
    };
    const dispose = mount(document.body, () => <Search find={find} />);
    const type = (text: string): void => {
      const field = document.querySelector('input');
      if (field) {
        field.value = text;
        field.dispatchEvent(new Event('input'));
      }
    };

    type('te');
    type('tea');
    await vi.advanceTimersByTimeAsync(300);
    type('teapot');
    await vi.advanceTimersByTimeAsync(300);

    expect(asked.map(([query]) => query)).toEqual(['', 'tea', 'teapot']);
    expect(asked[1]?.[1].aborted).toBe(true);
    dispose();
  });
});
