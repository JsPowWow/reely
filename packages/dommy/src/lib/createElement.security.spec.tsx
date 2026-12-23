import { a, createElement, div, iframe, mount } from '../index';

import type { DOMElementAria } from '../index';

// the claims of the README "Security" section
describe('createElement: what user data can do', () => {
  const host = (view: () => Node): HTMLElement => {
    const element = document.createElement('div');
    mount(element, view);
    return element;
  };
  const markup = '<img src=x onerror=alert(1)>';
  const untyped = (value: unknown): Record<string, never> => value as Record<string, never>;

  it('shows markup in a child or an attribute as text', () => {
    const view = host(() => <p title={markup}>{markup}</p>);

    expect(view.querySelector('img')).toBeNull();
    expect(view.textContent).toBe(markup);
  });

  it('sets a `javascript:` URL as written', () => {
    const link = a({ href: 'javascript:alert(1)' });

    expect(link.protocol).toBe('javascript:');
  });

  it('sets `srcdoc` as written, markup and all', () => {
    const frame = iframe({ srcdoc: '<script>alert(1)</script>' });

    expect(frame.getAttribute('srcdoc')).toBe('<script>alert(1)</script>');
  });

  it('takes no `innerHTML`: nothing is parsed', () => {
    const box = div(untyped({ innerHTML: markup }));

    expect(box.childNodes).toHaveLength(0);
  });

  it.each(['onclick', 'onClick', 'ONCLICK', 'OnClick'])('never sets the string prop `%s` as a handler', (name) => {
    const box = createElement('div', untyped({ [name]: 'alert(1)' }));

    expect(box.attributes).toHaveLength(0);
  });

  it('never sets a string handler given inside `aria`', () => {
    const box = div({ aria: untyped({ onclick: 'alert(1)' }) as DOMElementAria });

    expect(box.attributes).toHaveLength(0);
  });
});
