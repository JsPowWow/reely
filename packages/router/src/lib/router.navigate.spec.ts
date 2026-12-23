import { navigate } from './router.navigate';

// jsdom locks `location` down and loads no document, so the browser's is stood in for
const atShop = (): { assign: (url: URL) => void; replace: (url: URL) => void } => {
  const fake = {
    href: 'https://shop.test/cart',
    origin: 'https://shop.test',
    pathname: '/cart',
    assign: vi.fn(),
    replace: vi.fn(),
  };
  vi.stubGlobal('location', fake);
  return fake;
};

describe('navigate', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('leaves for a URL of another origin through `location`, adding no history entry', () => {
    const { assign, replace } = atShop();
    const push = vi.spyOn(history, 'pushState');

    navigate('https://pay.test/checkout');

    expect(assign).toHaveBeenCalledExactlyOnceWith(new URL('https://pay.test/checkout'));
    expect(replace).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it('takes the place of the current entry when replacing', () => {
    const { assign, replace } = atShop();
    const replaceState = vi.spyOn(history, 'replaceState');

    navigate(new URL('mailto:help@shop.test'), { replace: true });

    expect(replace).toHaveBeenCalledExactlyOnceWith(new URL('mailto:help@shop.test'));
    expect(assign).not.toHaveBeenCalled();
    expect(replaceState).not.toHaveBeenCalled();
  });

  it('never hands a script URL to `location`, which would run it', () => {
    const { assign, replace } = atShop();

    // the browser's history refuses it
    expect(() => navigate('javascript:alert(1)')).toThrow();
    expect(() => navigate(' JavaScript:alert(1)', { replace: true })).toThrow();
    expect(assign).not.toHaveBeenCalled();
    expect(replace).not.toHaveBeenCalled();
  });
});
