import { mounted, tick } from '../../../testing/dom.testing';
import { gift, size, withFactories, withJsx } from './elements.factories';

describe('the factory twin of the elements topic', () => {
  it('builds the DOM its JSX builds, with the same size preselected', () => {
    const jsx = mounted(withJsx);
    const tags = mounted(withFactories);

    expect(tags.host.innerHTML).toBe(jsx.host.innerHTML);
    expect([jsx, tags].map((page) => page.host.querySelector('select')?.value)).toEqual(['L', 'L']);
    jsx.dispose();
    tags.dispose();
  });

  it('writes the signals the same way, so one view follows the other', () => {
    const jsx = mounted(withJsx);
    const tags = mounted(withFactories);

    tick(tags.host);
    const select = tags.host.querySelector('select');
    if (select) select.value = 'M';
    select?.dispatchEvent(new Event('change'));

    expect([gift.value, size.value]).toEqual([true, 'M']);
    expect(jsx.host.querySelector('input')?.checked).toBe(true);
    expect(jsx.host.querySelector('select')?.value).toBe('M');
    jsx.dispose();
    tags.dispose();
  });
});
