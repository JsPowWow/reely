import { helpersOf, stripPlumbing } from './source.plumbing';

const words = "import { say, sayName, t, word, type DemoWord } from '../demo/demo.words';";

// what a reader sees: the dropped lines are gone, and every line of the file is still accounted for
const shown = (snippet: string, lang: 'ts' | 'tsx' = 'tsx'): string => {
  const code = `${words}\n\n${snippet}`;
  const stripped = stripPlumbing(code, lang);
  expect(stripped.split('\n')).toHaveLength(code.split('\n').length);
  return stripped
    .split('\n')
    .filter((line) => line.trim() !== '// #drop')
    .join('\n');
};

const styles = "import css from './demos.module.css';";

describe('site plumbing', () => {
  it('drops the imports of words and stylesheets, each with the blank line after it', () => {
    const code = [
      "import { signal } from '@reely/dommy';",
      '',
      styles,
      '',
      '// #region focus',
      'const a = 1;',
      '// #endregion',
    ].join('\n');

    expect(shown(code)).toBe(
      ["import { signal } from '@reely/dommy';", '', '// #region focus', 'const a = 1;', '// #endregion'].join('\n')
    );
  });

  it('writes a word without values as its English string', () => {
    expect(shown("const a = say('Like');\nconst b = say(\"Lisbon's\");", 'ts')).toBe(
      "const a = 'Like';\nconst b = \"Lisbon's\";"
    );
  });

  it('keeps `t` a getter where a string would not do', () => {
    const code = [
      "const a = { shows: t('blocked') };",
      "rates.value = t('Loading');",
      'page(t(title));',
      '<NavLink label={t(title)} />;',
    ].join('\n');

    expect(shown(code)).toBe(
      [
        "const a = { shows: () => 'blocked' };",
        "rates.value = () => 'Loading';",
        'page(() => title);',
        '<NavLink label={() => title} />;',
      ].join('\n')
    );
  });

  it('writes a string where a tag takes it', () => {
    const code = "import { h2 } from '@reely/dommy';\nh2({ aria: { ariaLabel: t('Top') } }, t('Lives'));";

    expect(shown(code, 'ts')).toBe("import { h2 } from '@reely/dommy';\nh2({ aria: { ariaLabel: 'Top' } }, 'Lives');");
  });

  it('writes a word in a JSX child as text, and in an attribute as a string', () => {
    expect(shown("<button title={t('Like it')}>{t('Like')}</button>;")).toBe("<button title='Like it'>Like</button>;");
  });

  it('keeps a braced string where JSX text would change what it says', () => {
    expect(shown("<p>{t(' padded ')}</p>;")).toBe("<p>{' padded '}</p>;");
    expect(shown("<p>{t('a < b')}</p>;")).toBe("<p>{'a < b'}</p>;");
    expect(shown("<p>\n  {t('one')}\n  {t('two')}\n</p>;")).toBe("<p>\n  {'one'}\n  {'two'}\n</p>;");
  });

  it('writes a word with values as a template, bound where `t` made a getter', () => {
    expect(shown("<output>{t('Slide {slide}', { slide })}</output>;")).toBe(
      '<output>{() => `Slide ${slide}`}</output>;'
    );
    expect(shown("const a = say('{n} of {total}', { n: at.value + 1, total: 5 });", 'ts')).toBe(
      'const a = `${at.value + 1} of 5`;'
    );
  });

  it('writes each branch of a chosen word, with the words among its values', () => {
    const code = "say(n === 1 ? '{who} heard it' : '{who} heard them', { who: say(who) });";

    expect(shown(code, 'ts')).toBe('n === 1 ? `${who} heard it` : `${who} heard them`;');
    expect(shown("const a = `${x}, ${say('Portugal')}`;", 'ts')).toBe('const a = `${x}, Portugal`;');
  });

  it('writes a word that comes from data as that data, in parentheses where it must be', () => {
    expect(shown('const a = [say(name), say(issue().title), sayName(folder)];', 'ts')).toBe(
      'const a = [name, issue().title, folder];'
    );
    expect(shown("say(on ? 'a' : 'b').toUpperCase();", 'ts')).toBe("(on ? 'a' : 'b').toUpperCase();");
  });

  it('writes a `t` called on the spot as the word it gives', () => {
    expect(shown("<p>{() => t(x ? 'a' : 'b')()}</p>;")).toBe("<p>{() => x ? 'a' : 'b'}</p>;");
    expect(shown("const a = t(x ? 'a' : 'b')().toUpperCase();", 'ts')).toBe("const a = (x ? 'a' : 'b').toUpperCase();");
    expect(shown("const a = [t(title)(), t('{n} left', { n })()];", 'ts')).toBe('const a = [title, `${n} left`];');
  });

  it('keeps a word that is not a literal one expression where an operator reaches into it', () => {
    const code = ['const a = y || t(x);', "const b = !say(x ? 'a' : 'b');", 'const c = say(x || y) ? 1 : 2;'].join(
      '\n'
    );

    expect(shown(code, 'ts')).toBe(
      ['const a = y || (() => x);', "const b = !(x ? 'a' : 'b');", 'const c = (x || y) ? 1 : 2;'].join('\n')
    );
  });

  it('keeps a call over several lines on the lines it had', () => {
    const code = ['const a = say(', "  n === 1 ? '{n} issue' : '{n} issues',", '  {', '    n,', '  }', ');'].join('\n');

    expect(shown(code, 'ts')).toBe(['const a = (', '  n === 1 ? `${n} issue` : `${n} issues`', ');'].join('\n'));
  });

  it('writes a call that opens its line where it ended, with nothing around it', () => {
    const code = ['const a = () =>', '  say(', "    '{n} left',", '    { n }', '  );'].join('\n');

    expect(shown(code, 'ts')).toBe(['const a = () =>', '  `${n} left`;'].join('\n'));
  });

  it('keeps a chosen word one expression where something reaches into it', () => {
    const code = ['const a = () =>', '  say(', '    one', "      ? 'a'", "      : 'b'", '  ).trim();'].join('\n');

    expect(shown(code, 'ts')).toBe(['const a = () =>', '  (one', "    ? 'a'", "    : 'b').trim();"].join('\n'));
  });

  it('writes `wordName`, a node of a word from data, as that data', () => {
    const code = [
      "import { wordName } from '../demo/demo.words';",
      '',
      'const row = <li>{wordName(todo.title)}</li>;',
    ].join('\n');

    expect(stripPlumbing(code, 'tsx').split('\n').at(-1)).toBe('const row = <li>{todo.title}</li>;');
  });

  it('makes a text node of `word`, or a string where it is a child of a tag', () => {
    const code = [
      "import { el } from './vanilla.dom';",
      "const a = (): Node => word('Home');",
      "el('a', {}, word('{n} left', { n }));",
      "row(word('row'));",
    ].join('\n');

    expect(shown(code, 'ts')).toBe(
      ["const a = (): Node => new Text('Home');", "el('a', {}, `${n} left`);", "row(new Text('row'));"].join('\n')
    );
  });

  it('writes a class of a stylesheet as its name', () => {
    const code = [
      styles,
      "import own from './own.module.css';",
      '<i className={css.row} />;',
      '<i className={`${css.plate} ${own.pointed}`} />;',
      '<i className={`${css.plate} ${state}`} />;',
      'div({ className: css.tickets }, list.toggle(css.turnB));',
      '<i className={`${css.plate} ${css[look]}`} />;',
    ].join('\n');

    expect(shown(code)).toBe(
      [
        "<i className='row' />;",
        "<i className='plate pointed' />;",
        '<i className={`plate ${state}`} />;',
        "div({ className: 'tickets' }, list.toggle('turnB'));",
        '<i className={`plate ${look}`} />;',
      ].join('\n')
    );
  });

  it('writes the type of a word as `string`', () => {
    expect(shown('const a: Record<Size, DemoWord> = {};', 'ts')).toBe('const a: Record<Size, string> = {};');
  });

  it('writes `follow` as a local helper on the line that imported it', () => {
    const code = "import { follow, say } from '../demo/demo.words';\n\nfollow(a, () => say('x'));";

    expect(stripPlumbing(code, 'ts').split('\n')).toEqual([
      'const follow = <N extends Node>(node: N, write: (node: N) => void): N => (write(node), node);',
      '// #drop',
      "follow(a, () => 'x');",
    ]);
  });

  it("writes the site's locale as English", () => {
    const code = "import { locale } from '../i18n/locale';\n\nplural(n, forms, locale.value);";

    expect(shown(code, 'ts')).toBe("plural(n, forms, 'en');");
  });

  it("drops the imports of the router demos' helpers, which are listed after them", () => {
    const code = "import { frame } from './frame';\nimport { el } from './vanilla.dom';\n\nframe([el('a')]);";

    expect(shown(code, 'ts')).toBe("frame([el('a')]);");
    expect(helpersOf(code, 'ts')).toEqual(['frame.ts', 'vanilla.dom.ts']);
  });

  it('leaves everything else byte for byte', () => {
    const code = [
      "import { css } from './css';",
      '',
      '// #region focus  ',
      "const t = (a: string): string => a; // say('x')",
      'css.row;\t',
    ].join('\n');

    expect(stripPlumbing(code, 'ts')).toBe(code);
  });
});
