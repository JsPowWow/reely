import { effect } from '@reely/signals';

describe('the listings of the advanced topics', () => {
  beforeEach(() => {
    vi.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    document.body.replaceChildren();
    localStorage.clear();
  });

  it('runs the effect of a cart once a write, and once a batch', async () => {
    const cart = await import('./advanced.batch');

    expect(vi.mocked(console.log).mock.calls).toEqual([['Pay €2'], ['Pay €4'], ['Pay €9']]);
    expect(cart.total.value).toBe(9);
  });

  it('reruns nothing that reads a name when only the score changes', async () => {
    const { player, playerName } = await import('./advanced.granularity');
    const seen = vi.fn();
    effect(() => seen(playerName.value));

    player.value = { ...player.value, score: 5 };

    expect(seen).toHaveBeenCalledOnce();
  });

  it('clamps every write from outside', async () => {
    const { health } = await import('./advanced.self.write');

    health.value = 999;

    expect(health.value).toBe(100);
  });

  it('throws on a cycle of two effects', async () => {
    const { kickOff } = await import('./advanced.cycle');

    expect(kickOff).toThrow('a cycle of effects');
  });

  it('logs a message once, whatever the author is renamed to', async () => {
    const { author, message, log } = await import('./advanced.untracked');

    message.value = 'hi';
    author.value = 'Grace';

    expect(log.value).toEqual(['Ada: hi']);
  });
});
