import { Await, For, mount, signal } from '../index';

const LANGS = ['de', 'pt', 'se'] as const;

const option = (code: () => string) => <option value={code}>{code}</option>;
const options = (each: () => readonly string[]) => (
  <For each={each} by={(code) => code}>
    {option}
  </For>
);

// the choice is written again from a `MutationObserver`, which runs in a microtask
const settled = (): Promise<void> => Promise.resolve();

const render = (view: () => Node): { select: HTMLSelectElement; dispose: VoidFunction } => {
  const host = document.createElement('div');
  const dispose = mount(host, view);
  return { select: host.querySelector('select') as HTMLSelectElement, dispose };
};

describe('a `select` whose options change after it', () => {
  it('selects the bound value once `For` renders it', async () => {
    const list = signal<readonly string[]>([]);
    const { select } = render(() => <select value={signal('pt')}>{options(list)}</select>);

    list.value = LANGS;
    await settled();

    expect(select.value).toBe('pt');
  });

  it('selects the bound value once `Await` renders the options', async () => {
    const loading = Promise.resolve(LANGS);
    const { select } = render(() => (
      <select value={signal('pt')}>
        <Await promise={loading} catch={() => null}>
          {(codes) => codes.map((code) => <option value={code}>{code}</option>)}
        </Await>
      </select>
    ));

    await loading;
    await settled();

    expect(select.value).toBe('pt');
  });

  it('keeps the latest bound value when the list is replaced, in an `optgroup` too', async () => {
    const list = signal<readonly string[]>(LANGS);
    const chosen = signal('de');
    const { select } = render(() => (
      <select value={chosen}>
        <optgroup label='all'>{options(list)}</optgroup>
      </select>
    ));
    chosen.value = 'pt';

    list.value = ['fr', 'pt', 'it'];
    await settled();
    expect(select.value).toBe('pt');

    list.value = ['fr', 'it'];
    await settled();
    expect(select.selectedIndex).toBe(-1);

    list.value = ['fr', 'it', 'pt'];
    await settled();
    expect(select.value).toBe('pt');
  });

  it('follows an option whose value arrives in its bound text', async () => {
    const label = signal('loading');
    const { select } = render(() => (
      <select value='pt'>
        <option>de</option>
        <option>{label}</option>
      </select>
    ));

    label.value = 'pt';
    await settled();

    expect(select.value).toBe('pt');
  });

  it('selects a static value once its option arrives', async () => {
    const list = signal<readonly string[]>([]);
    const { select } = render(() => <select value='pt'>{options(list)}</select>);

    list.value = LANGS;
    await settled();

    expect(select.value).toBe('pt');
  });

  it("leaves the user's choice over a static value", async () => {
    const list = signal<readonly string[]>(LANGS);
    const { select } = render(() => <select value='pt'>{options(list)}</select>);
    select.value = 'se';
    select.dispatchEvent(new Event('change', { bubbles: true }));

    list.value = [...LANGS, 'fr'];
    await settled();

    expect(select.value).toBe('se');
  });

  it('selects the bound `selectedIndex` once that option arrives', async () => {
    const list = signal<readonly string[]>([]);
    const { select } = render(() => <select selectedIndex={signal(1)}>{options(list)}</select>);

    list.value = LANGS;
    await settled();

    expect(select.selectedIndex).toBe(1);
  });

  it('writes nothing after disposal', async () => {
    const list = signal<readonly string[]>(LANGS);
    const { select, dispose } = render(() => <select value={signal('pt')}>{options(list)}</select>);
    dispose();

    select.replaceChildren(new Option('de'), new Option('pt'));
    await settled();

    expect(select.value).toBe('de');
  });
});
