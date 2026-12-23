import { flip } from '../index';

const place = (element: Element, top: number): void => {
  element.getBoundingClientRect = () => ({ left: 0, top } as DOMRect);
};

describe('flip', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('animates each child that moved from where it was to where it is', () => {
    const list = document.createElement('ol');
    const [first, second] = [document.createElement('li'), document.createElement('li')];
    list.append(first, second);
    place(first, 0);
    place(second, 40);
    const animations = [first, second].map((row) => (row.animate = vi.fn()));

    flip(list, () => {
      list.append(first);
      place(first, 40);
      place(second, 0);
    });

    expect(animations[0]).toHaveBeenCalledWith(
      [{ transform: 'translate(0px, -40px)' }, { transform: 'none' }],
      expect.objectContaining({ duration: 250 })
    );
    expect(animations[1]).toHaveBeenCalledWith(
      [{ transform: 'translate(0px, 40px)' }, { transform: 'none' }],
      expect.anything()
    );
  });

  it('starts a move from where a moving row is, not from where its last animation would put it', () => {
    const list = document.createElement('ol');
    const row = document.createElement('li');
    list.append(row);
    let layout = 40;
    let offset = -30; // what a running animation still adds
    row.getBoundingClientRect = () => ({ left: 0, top: layout + offset } as DOMRect);
    const running = { cancel: vi.fn(() => (offset = 0)) } as unknown as Animation;
    row.animate = vi.fn(() => running);
    flip(list, () => (layout = 80));
    offset = -30;

    flip(list, () => (layout = 120));

    expect(running.cancel).toHaveBeenCalledOnce();
    expect(row.animate).toHaveBeenLastCalledWith(
      [{ transform: 'translate(0px, -70px)' }, { transform: 'none' }],
      expect.anything()
    );
  });

  it('leaves new and unmoved children still, and moves nothing under reduced motion', () => {
    const list = document.createElement('ol');
    const kept = document.createElement('li');
    list.append(kept);
    place(kept, 0);
    kept.animate = vi.fn();
    const added = document.createElement('li');
    added.animate = vi.fn();

    flip(list, () => list.append(added));
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    flip(list, () => list.prepend(added));

    expect(kept.animate).not.toHaveBeenCalled();
    expect(added.animate).not.toHaveBeenCalled();
  });

  it('measures nothing under reduced motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    const list = document.createElement('ol');
    const row = document.createElement('li');
    list.append(row);
    const measure = vi.spyOn(row, 'getBoundingClientRect');
    const change = vi.fn();

    flip(list, change);

    expect(change).toHaveBeenCalledOnce();
    expect(measure).not.toHaveBeenCalled();
  });

  it('moves a child without `animate` (jsdom) to its place without an animation', () => {
    const list = document.createElement('ol');
    const [first, second] = [document.createElement('li'), document.createElement('li')];
    list.append(first, second);
    place(first, 0);
    place(second, 40);

    expect(() =>
      flip(list, () => {
        list.append(first);
        place(first, 40);
        place(second, 0);
      })
    ).not.toThrow();
    expect(list.firstElementChild).toBe(second);
  });
});
