import { mount } from '@reely/dommy';

import { revealCurrent } from './rail.reveal';

describe('revealCurrent', () => {
  const disposers: VoidFunction[] = [];
  const screenHeight = 768;

  // jsdom lays nothing out: the current link is put where the test says
  const railWithCurrentAt = (top: number): Node => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, top, 200, 44));
    const rail = document.createElement('nav');
    rail.innerHTML = '<a href="/a" aria-current="page">A</a>';
    return rail;
  };

  const mounted = (rail: Node): Element => {
    const host = document.createElement('div');
    disposers.push(mount(host, () => revealCurrent(rail)));
    vi.advanceTimersByTime(0);
    const nav = host.querySelector('nav');
    if (!nav) throw new Error('no rail');
    return nav;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('innerHeight', screenHeight);
  });

  afterEach(() => {
    disposers.splice(0).forEach((dispose) => dispose());
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('brings a current link below the screen to its middle', () => {
    expect(mounted(railWithCurrentAt(1000)).scrollTop).toBe(1000 - screenHeight / 2);
  });

  it('leaves the rail at its top while the current link is on the screen', () => {
    expect(mounted(railWithCurrentAt(500)).scrollTop).toBe(0);
  });

  it('leaves a rail with no current link alone', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 1000, 200, 44));

    expect(mounted(document.createElement('nav')).scrollTop).toBe(0);
  });
});
