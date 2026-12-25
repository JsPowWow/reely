import { clickButton, mounted } from '../../../testing/dom.testing';
import { LiveStandings } from './live.standings';

import type { Mounted } from '../../../testing/dom.testing';

describe('LiveStandings (dommy-kit)', () => {
  let view: Mounted;

  const names = (): string[] =>
    Array.from(view.host.querySelectorAll('li > span:first-child'), (name) => name.textContent ?? '');
  const points = (): string[] =>
    Array.from(view.host.querySelectorAll('li > span + span'), (it) => it.textContent ?? '');
  const lit = (): string[] =>
    Array.from(view.host.querySelectorAll('li[data-lead="true"] > span:first-child'), (name) => name.textContent ?? '');

  beforeEach(() => {
    vi.useFakeTimers();
    view = mounted(() => <LiveStandings />);
  });

  afterEach(() => {
    view.dispose();
    vi.useRealTimers();
    vi.restoreAllMocks();
    Reflect.deleteProperty(Element.prototype, 'animate');
  });

  it('moves the rows by the numbers, at most once a second, while the numbers stay live', () => {
    expect(names()).toEqual(['Comet', 'Falcon', 'Lynx', 'Orca', 'Vega']);

    vi.advanceTimersByTime(250);
    const first = names();
    vi.advanceTimersByTime(1800);
    const held = { names: names(), points: points() };
    vi.advanceTimersByTime(200);

    expect(first).toEqual(['Lynx', 'Vega', 'Falcon', 'Orca', 'Comet']);
    // Vega has passed Lynx, and the rows stay until the second is over
    expect(held).toEqual({ names: first, points: ['58', '63', '53', '43', '33'] });
    expect(names()).toEqual(['Vega', 'Lynx', 'Falcon', 'Orca', 'Comet']);
  });

  it('slides the rows that change places', () => {
    // jsdom lays nothing out: a row stands as far down as it is in its list
    const animate = vi.fn();
    Element.prototype.animate = animate;
    vi.spyOn(HTMLLIElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLLIElement) {
      const top = this.parentElement ? Array.from(this.parentElement.children).indexOf(this) * 40 : 0;
      return DOMRect.fromRect({ y: top, width: 200, height: 32 });
    });

    vi.advanceTimersByTime(250);

    // Comet, Falcon, Lynx, Orca, Vega become Lynx, Vega, Falcon, Orca, Comet: Orca stays
    expect(animate).toHaveBeenCalledTimes(4);
  });

  it('lights the row that has just taken the lead, and only for a moment', () => {
    vi.advanceTimersByTime(200);
    const atOnce = lit();
    vi.advanceTimersByTime(599);
    const beforeTheEnd = lit();
    vi.advanceTimersByTime(1);

    expect([atOnce, beforeTheEnd, lit()]).toEqual([['Lynx'], ['Lynx'], []]);
  });

  it('tells a screen reader who leads, not every tick, and at most once in five seconds', () => {
    const live = view.host.querySelectorAll('output, [role="status"], [aria-live]:not([aria-live="off"])');
    const said = [live[0]?.textContent];

    for (let time = 0; time < 10_000; time += 100) {
      vi.advanceTimersByTime(100);
      if (live[0]?.textContent !== said.at(-1)) {
        said.push(live[0]?.textContent);
      }
    }

    expect(live).toHaveLength(1);
    expect(said.length).toBeGreaterThan(1);
    expect(said.length).toBeLessThanOrEqual(4);
    expect(said.every((sentence) => sentence?.endsWith(' leads'))).toBe(true);
  });

  it('holds the standings while paused', () => {
    vi.advanceTimersByTime(2000);
    clickButton(view.host, 'Pause');
    vi.advanceTimersByTime(2000);
    const paused = points();
    vi.advanceTimersByTime(2000);
    const still = points();
    clickButton(view.host, 'Resume');
    vi.advanceTimersByTime(200);

    expect(still).toEqual(paused);
    expect(points()).not.toEqual(paused);
  });

  it('leaves no timer behind, and writes nothing more, once the page is left', () => {
    vi.advanceTimersByTime(2300);
    view.dispose();
    const left = view.host.innerHTML;
    vi.advanceTimersByTime(5000);

    expect(vi.getTimerCount()).toBe(0);
    expect(view.host.innerHTML).toBe(left);
  });
});
