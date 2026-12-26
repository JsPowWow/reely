import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// jsdom lays nothing out: these hold the rules that give the chrome's links a finger's 44px, measured in a browser
const declarations = (file: string, selector: string): string =>
  readFileSync(resolve(__dirname, file), 'utf8')
    .split('}')
    .filter((block) =>
      block
        .slice(0, block.lastIndexOf('{'))
        .split(/[{,]/)
        .some((each) => each.replace(/\/\*[\s\S]*?\*\//g, '').trim() === selector)
    )
    .map((block) => block.slice(block.lastIndexOf('{') + 1))
    .join('');

const reach = 'inset: min(0px, (100% - 2.75rem) / 2)';
const tall = 'min-height: 2.75rem';
const wide = 'min-width: 2.75rem';

describe('a finger on the chrome', () => {
  it.each([
    ['site.module.css', '.theme::after'],
    ['site.module.css', '.language::after'],
    ['guide.module.css', '.home::after'],
  ])('reaches past the drawn box in %s %s', (file, selector) => {
    expect(declarations(file, selector)).toContain(reach);
  });

  it.each([
    ['site.footer.module.css', '.links a'],
    ['site.footer.module.css', '.colophon a'],
    ['../pages/dommy/dommy.header.module.css', '.link'],
  ])('has a box wide and tall enough in %s %s', (file, selector) => {
    expect(declarations(file, selector)).toContain(tall);
    expect(declarations(file, selector)).toContain(wide);
  });

  it.each([
    ['copy.button.module.css', '.copy'],
    ['../demo/demo.module.css', '.disclosure'],
    ['../demo/demo.module.css', '.above'],
    ['../reference/reference.module.css', '.source'],
  ])('makes %s %s tall and wide enough on a touch screen', (file, selector) => {
    const touch = readFileSync(resolve(__dirname, file), 'utf8').split('@media (pointer: coarse)')[1] ?? '';

    expect(touch).toContain(selector);
    expect(touch).toContain(tall);
    expect(touch).toContain(wide);
  });

  it('has a row tall enough for the pager and the folded docs topics', () => {
    expect(declarations('guide.module.css', '.pager a')).toContain(tall);
    expect(readFileSync(resolve(__dirname, '../pages/docs/docs.module.css'), 'utf8')).toContain(
      '@media (pointer: coarse), (max-width: 60em) {\n  .topicLink'
    );
  });
});
