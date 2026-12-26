import { mount } from '@reely/dommy';

import { clickButton } from '../../../../testing/dom.testing';
import { CanvasRace } from './canvas.race';
import { CrewList } from './crew.list';
import { Hud } from './hud';
import { Leak } from './leak';
import { PauseMenu } from './pause.menu';
import { RideRating } from './star.rating';

const disposers: VoidFunction[] = [];

const render = (view: () => Node): HTMLElement => {
  const host = document.createElement('div');
  document.body.append(host);
  disposers.push(mount(host, view));
  return host;
};

const text = (host: Element, selector: string): string | null | undefined => host.querySelector(selector)?.textContent;

afterEach(() => {
  disposers.splice(0).forEach((dispose) => dispose());
  document.body.replaceChildren();
  vi.useRealTimers();
});

describe('CrewList', () => {
  it('announces a removed car and keeps the focus on the next button, then on the list', () => {
    const host = render(CrewList);
    const remove = (): [string | null | undefined, string | null | undefined] => {
      const button = host.querySelector('button');
      button?.focus();
      button?.click();
      return [
        host.querySelector('[role="status"]')?.textContent,
        document.activeElement?.getAttribute('aria-label') ?? document.activeElement?.tagName,
      ];
    };

    expect(remove()).toEqual(['Comet removed', 'Remove Falcon']);
    expect(remove()).toEqual(['Falcon removed', 'Cars']);
  });
});

describe('Hud', () => {
  it('recalculates only for the value it shows', () => {
    const host = render(Hud);

    clickButton(host, 'Shoot');
    const afterUnread = text(host, '[data-runs]');
    clickButton(host, 'Take damage');

    expect(afterUnread).toBe('1');
    expect(text(host, '[data-runs]')).toBe('2');
    expect(text(host, 'output')).toBe('90');
  });

  it('reads the ammo after the switch, and then health no longer counts', () => {
    const host = render(Hud);

    clickButton(host, 'Switch view');
    clickButton(host, 'Take damage');

    expect(text(host, 'output')).toBe('30');
    expect(text(host, '[data-runs]')).toBe('2');
  });
});

describe('Leak', () => {
  it('keeps every hand-made node listening, and none of the Show branches', () => {
    const host = render(Leak);
    const times = (label: string): void => {
      for (let click = 0; click < 4; click++) {
        clickButton(host, label);
      }
    };

    times('Toggle with Show');
    const afterShow = text(host, '[data-listening]');
    times('Toggle by hand');

    expect(afterShow).toBe('0');
    expect(text(host, '[data-listening]')).toBe('2');
  });
});

describe('PauseMenu', () => {
  it('focuses Resume once the menu is on screen, and closes by it', () => {
    vi.useFakeTimers();
    const host = render(PauseMenu);

    clickButton(host, 'Pause');
    vi.advanceTimersByTime(0);
    const focused = document.activeElement?.textContent;
    clickButton(host, 'Resume');

    expect(focused).toBe('Resume');
    expect(host.querySelector('p')).toBeNull();
  });
});

describe('CanvasRace', () => {
  it('counts laps while it runs, and cancels the loop when the track goes', () => {
    vi.useFakeTimers();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const host = render(CanvasRace);

    clickButton(host, 'Start');
    vi.advanceTimersByTime(4000);
    const laps = Number(text(host, '[data-laps]'));
    clickButton(host, 'Stop');

    expect(laps).toBeGreaterThan(0);
    expect(vi.getTimerCount()).toBe(0);
    vi.restoreAllMocks();
  });
});

describe('RideRating', () => {
  it('takes the rating its custom element sends, and hands it back as the attribute', () => {
    const host = render(RideRating);

    host.querySelector<HTMLButtonElement>('button[aria-label="5 of 5"]')?.click();

    expect(host.querySelector('output')?.textContent).toBe('5');
    expect(host.querySelector('star-rating')?.getAttribute('stars')).toBe('5');
    expect(host.querySelector('star-rating')?.textContent).toBe('★★★★★');
  });

  it('names its group of stars and presses the one that is the rating', () => {
    const host = render(RideRating);
    const rating = host.querySelector('star-rating');
    const pressed = (): (string | null)[] =>
      Array.from(host.querySelectorAll('button'), (mark) => mark.getAttribute('aria-pressed'));
    const before = pressed();

    host.querySelector<HTMLButtonElement>('button[aria-label="5 of 5"]')?.click();

    expect(rating?.getAttribute('role')).toBe('group');
    expect(rating?.getAttribute('aria-label')).toBe('Rate the ride');
    expect(before).toEqual(['false', 'false', 'true', 'false', 'false']);
    expect(pressed()).toEqual(['false', 'false', 'false', 'false', 'true']);
  });
});
