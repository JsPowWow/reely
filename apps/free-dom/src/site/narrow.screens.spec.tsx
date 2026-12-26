import { readdirSync, readFileSync } from 'node:fs';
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

  it('draws the header tighter on a tablet, so the Russian names leave the switches on its row', () => {
    const tablet = rule('site.module.css', '@media (max-width: 52em)');

    expect(tablet).toMatch(/\.header \{[^}]*column-gap: 0\.75rem/);
    expect(tablet).toMatch(/\.link \{[^}]*font-size: 1\.125rem/);
  });

  it('keeps the section links a finger tall where their second row reaches past a phone', () => {
    expect(rule('site.module.css', '@media (min-width: 40.0625em) and (max-width: 43.5em)')).toMatch(
      /\.link \{[^}]*min-height: 2\.75rem/
    );
  });

  it('sets the home claim and the meter tight, so the write counts reach the first screen', () => {
    const phone = '@media (max-width: 45em)';

    expect(rule('../pages/home/home.module.css', phone)).toContain('.claim p');
    expect(rule('../demo/demo.module.css', `${phone} {\n  .pit`)).toContain('row-gap');
  });

  it('tells the race board its width on a phone, the page less the gutters of its opening band', () => {
    const gutter = /--gutter: (clamp\([^)]*\));/.exec(readFileSync(resolve(__dirname, 'band.module.css'), 'utf8'))?.[1];
    const told = rule('../pages/home/home.module.css', '@media (hover: none) and (max-width: 45em)');

    expect(told).toContain(`--board-width: calc(100vw - 2 * ${gutter});`);
    expect(readFileSync(resolve(__dirname, '../pages/home/scoreboard/scoreboard.module.css'), 'utf8')).toContain(
      'var(--board-width, 100cqi)'
    );
  });

  it('wraps listings under the start of each line, and posts the write counts in one row', () => {
    const phone = '@media (max-width: 30em) {';
    const css = readFileSync(resolve(__dirname, '../demo/demo.module.css'), 'utf8').split(phone).slice(1).join('');

    expect(css).toMatch(/\.source \{[^}]*white-space: pre-wrap/);
    expect(css).toContain('text-indent: calc(-1 * (var(--indent, 0) + 2) * 1ch)');
    expect(css).toMatch(/\.pit \.board \{[^}]*flex-wrap: wrap/);
    expect(css).toContain('container-type: normal');
  });

  it('keeps the memory game bar to a row of figures and a row of buttons', () => {
    const file = '../pages/games/memory/memory.module.css';

    expect(rule(file, '@container (max-width: 24rem)')).toMatch(/\.game \.controls \{[^}]*flex-wrap: nowrap/);
    expect(rule(file, '@container (max-width: 18rem)')).toContain('flex-direction: column');
  });

  it('puts a package size under its name, so a long name does not run into it', () => {
    expect(rule('../pages/home/home.module.css', '@media (max-width: 22em)')).toMatch(
      /\.size \{[^}]*grid-area: auto \/ 1 \/ auto \/ -1/
    );
  });

  it('lets a todo row drop its remove button under a long task, on the first app page', () => {
    const css = readFileSync(resolve(__dirname, '../pages/docs/demos/todo/todo.module.css'), 'utf8');

    expect(css).toMatch(/\.item \{[^}]*flex-wrap: wrap/);
    expect(css).toMatch(/\.label \{[^}]*flex: 1 1 8rem/);
  });

  // Vite copies a composed sheet into the composing page's chunk, where it loads again and undoes the narrow rules
  it('keeps the shared sheets of the site in one copy, so no later one undoes a page on a phone', () => {
    const src = resolve(__dirname, '..');
    const copied = readdirSync(src, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.css'))
      .flatMap((file) =>
        [...readFileSync(resolve(src, file), 'utf8').matchAll(/composes:[^;]*from '([^']+)'/g)]
          .map(([, from = '']) => resolve(src, file, '..', from))
          .filter((from) => from.startsWith(__dirname))
          .map((from) => `${file} composes ${from.slice(src.length + 1)}`)
      );

    expect(copied).toEqual([]);
  });
});
