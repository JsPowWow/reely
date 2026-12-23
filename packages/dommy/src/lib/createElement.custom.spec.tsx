import { createElement, mount, signal } from '../index';

// a custom element of an app, declared the way the DOM types any element
class RaceFlag extends HTMLElement {
  public label = '';
  public waving = false;
}
customElements.define('race-flag', RaceFlag);

declare global {
  interface HTMLElementTagNameMap {
    'race-flag': RaceFlag;
  }
  interface HTMLElementEventMap {
    'flag-raised': CustomEvent<{ lap: number }>;
  }
}

const raise = (target: EventTarget, lap: number): boolean =>
  target.dispatchEvent(new CustomEvent('flag-raised', { detail: { lap } }));

describe('custom elements', () => {
  it('renders a declared one in JSX, its props bound as on any element', () => {
    const label = signal('yellow');
    const waving = signal(false);
    const host = document.createElement('div');
    mount(host, () => <race-flag label={label} waving={waving} data-post='4' />);
    const flag = host.querySelector('race-flag');

    label.value = 'red';
    waving.value = true;

    expectTypeOf(flag).toEqualTypeOf<RaceFlag | null>();
    expect(flag?.getAttribute('label')).toBe('red');
    expect(flag?.getAttribute('data-post')).toBe('4');
    expect(flag?.waving).toBe(true);
  });

  it('creates a declared one with `createElement`, typed as its class', () => {
    let referenced: RaceFlag | undefined;

    const flag = createElement('race-flag', { elementRef: (element) => (referenced = element) }, 'go');

    expectTypeOf(flag).toEqualTypeOf<RaceFlag>();
    expect(flag).toBeInstanceOf(RaceFlag);
    expect(referenced).toBe(flag);
    expect(flag.textContent).toBe('go');
  });
});

describe('custom events', () => {
  it('listens to the exact name after `on:`, with the declared event and element types', () => {
    const laps: number[] = [];
    const flag = createElement('race-flag', {
      'on:flag-raised': (event) => {
        expectTypeOf(event.detail).toEqualTypeOf<{ lap: number }>();
        expectTypeOf(event.currentTarget).toEqualTypeOf<RaceFlag>();
        laps.push(event.detail.lap);
      },
    });

    raise(flag, 3);

    expect(laps).toEqual([3]);
  });

  it('takes `on:` in JSX, on an HTML and an SVG element, the case of the name kept', () => {
    const seen: string[] = [];
    const view = (
      <div on:flag-raised={(event) => seen.push(`div ${event.detail.lap}`)} on:pitStop={(event) => seen.push(event.type)}>
        <svg on:flag-raised={(event) => seen.push(`svg ${event.detail.lap}`)} />
      </div>
    ) as HTMLDivElement;

    view.dispatchEvent(new Event('pitstop'));
    view.dispatchEvent(new Event('pitStop'));
    raise(view.firstElementChild ?? view, 1);
    raise(view, 2);

    expect(seen).toEqual(['pitStop', 'svg 1', 'div 2']);
    expect(view.getAttributeNames()).toEqual([]);
  });

  it('gives an undeclared event as an `Event`, and takes descriptors and the abort signal', () => {
    const controller = new AbortController();
    const once = vi.fn();
    const aborted = vi.fn();
    const view = createElement('div', {
      eventsAbortSignal: controller.signal,
      'on:lights-out': {
        handleEvent: (event) => {
          expectTypeOf(event.type).toEqualTypeOf<string>();
          once();
        },
        once: true,
      },
      'on:green-light': aborted,
    });

    view.dispatchEvent(new Event('lights-out'));
    view.dispatchEvent(new Event('lights-out'));
    controller.abort();
    view.dispatchEvent(new Event('green-light'));

    expect(once).toHaveBeenCalledOnce();
    expect(aborted).not.toHaveBeenCalled();
  });
});
