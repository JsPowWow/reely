import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { mount } from '@reely/dommy';

import { InstallLine } from './install.line';

// jsdom lays nothing out: these hold the rules that keep the narrowest phones tidy, measured in a browser
const rule = (file: string, query: string): string =>
  readFileSync(resolve(__dirname, file), 'utf8').split(query)[1]?.split(/^@/m)[0] ?? '';

describe('a narrow phone', () => {
  it('lets the install command break, so a long package name never scrolls the page sideways', () => {
    const host = document.createElement('div');
    const dispose = mount(host, () => <InstallLine name='state-machine' />);

    expect(host.querySelector('code')?.classList).toContain('wraps');
    dispose();
  });

  it('sets the Russian section names smaller, so the header keeps them on one row', () => {
    expect(rule('site.module.css', '@media (max-width: 26em)')).toContain('.link:lang(ru)');
    expect(rule('site.module.css', '@media (max-width: 19em)')).toContain('.link:lang(ru)');
  });

  it('keeps the memory game bar to a row of figures and a row of buttons', () => {
    const file = '../pages/games/memory/memory.module.css';

    expect(rule(file, '@container (max-width: 24rem)')).toMatch(/\.game \.controls \{[^}]*flex-wrap: nowrap/);
    expect(rule(file, '@container (max-width: 18rem)')).toContain('flex-direction: column');
  });
});
