import { audio, createElement, input, select, signal, video } from '../index';

const laps = () => [<option value='a'>a</option>, <option value='b'>b</option>];

describe('createElement: state no attribute holds', () => {
  it.each([
    ['volume', () => <audio volume={0.5} />, 0.5],
    ['playbackRate', () => <video playbackRate={2} />, 2],
    ['defaultPlaybackRate', () => audio({ defaultPlaybackRate: 1.5 }), 1.5],
    ['currentTime', () => video({ currentTime: 30 }), 30],
    ['selectedIndex', () => <select selectedIndex={1}>{laps()}</select>, 1],
    ['selectedIndex', () => select({ selectedIndex: 1 }, ...laps()), 1],
    ['valueAsNumber', () => <input type='number' valueAsNumber={42} />, 42],
  ])('sets `%s` as a property', (property, create, expected) => {
    const element = create() as Element;

    expect(Reflect.get(element, property)).toBe(expected);
    expect(element.hasAttribute(property)).toBe(false);
  });

  it.each([
    ['volume', 'audio', 0.2, 1],
    ['playbackRate', 'video', 2, 1],
    ['defaultPlaybackRate', 'video', 2, 1],
    ['currentTime', 'video', 12, 0],
    ['valueAsNumber', 'input', 7, NaN],
  ] as const)('follows a bound `%s` on `<%s>`, `null` restoring its default', (property, tag, next, cleared) => {
    const state = signal<number | null>(0.5);
    const element = createElement(tag as 'input', { type: 'number', ...({ [property]: state } as object) });

    expect(Reflect.get(element, property)).toBe(0.5);
    state.value = next;
    expect(Reflect.get(element, property)).toBe(next);
    state.value = null;
    expect(Reflect.get(element, property)).toBe(cleared);
  });

  it('follows a bound `selectedIndex`, `null` selecting nothing', () => {
    const index = signal<number | null>(1);
    const list = select({ selectedIndex: index }, ...laps());

    expect(list.value).toBe('b');
    index.value = 0;
    expect(list.value).toBe('a');
    index.value = null;
    expect(list.selectedIndex).toBe(-1);
  });

  it('keeps a number as the attribute where the element has no such property', () => {
    const element = <div {...{ volume: 3, currentTime: 4 }} />;

    expect((element as Element).getAttribute('volume')).toBe('3');
    expect((element as Element).getAttribute('currentTime')).toBe('4');
  });

  it('keeps a live name as the attribute on an SVG element', () => {
    const shape = <circle {...{ value: '3', muted: true }} />;

    expect((shape as Element).getAttribute('value')).toBe('3');
    expect((shape as Element).hasAttribute('muted')).toBe(true);
  });
});

describe('createElement: a number as the `value` of an input', () => {
  it.each(['number', 'range'])('shows and follows a bound number in `<input type="%s">`', (type) => {
    const laps = signal(5);
    const element = (<input type={type} value={laps} />) as HTMLInputElement;

    expect(element.value).toBe('5');
    laps.value = 7;
    expect(element.value).toBe('7');
  });

  it('takes a static number and a getter of one', () => {
    expect((<input type='number' value={3} />) as HTMLInputElement).toHaveProperty('value', '3');
    expect(input({ type: 'number', value: () => 4 }).value).toBe('4');
  });

  it('takes no number where the DOM types a string alone', () => {
    const count = signal(1);
    // @ts-expect-error the `value` of a button is a string
    createElement('button', { value: count });
  });
});
