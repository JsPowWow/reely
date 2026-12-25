import { mount } from '@reely/dommy';

import { InstallLine } from './install.line';

describe('a narrow phone', () => {
  it('lets the install command break, so a long package name never scrolls the page sideways', () => {
    const host = document.createElement('div');
    const dispose = mount(host, () => <InstallLine name='state-machine' />);

    expect(host.querySelector('code')?.classList).toContain('wraps');
    dispose();
  });
});
