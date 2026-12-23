// @vitest-environment node
import { addOrigins, isDemoModule, sourceOrigins } from './source.origins.plugin';

const file = '/repo/apps/free-dom/src/pages/docs/demos/demo.tsx';

// the code after the two imports the plugin adds
const transformed = (code: string): string | undefined => addOrigins(code, file)?.code.split('\n').slice(2).join('\n');

describe('isDemoModule', () => {
  it.each([
    'pages/evolution/steps/step7.bind.ts',
    'pages/docs/demos/advanced/flavours.tsx',
    'pages/dommy/examples/real.element.ts',
    'pages/package/demos/router/mail.client.ts',
    'pages/labs/demos/panels.into.tsx',
  ])('takes %s', (path) => {
    expect(isDemoModule(`/repo/apps/free-dom/src/${path}`)).toBe(true);
  });

  it.each([
    'pages/games/memory/memory.game.tsx',
    'pages/home/scoreboard/scoreboard.tsx',
    'pages/docs/docs.page.tsx',
    'pages/docs/snippets/start.mount.tsx',
    'pages/package/demos/cart.store.spec.tsx',
    'pages/package/demos/router/frame.ts',
    'pages/package/demos/router/vanilla.dom.ts',
    'pages/labs/demos/dml.examples.tsx',
    'pages/docs/demos/demos.module.css',
    'pages/docs/demos/like.button.tsx?highlight',
  ])('leaves %s', (path) => {
    expect(isDemoModule(`/repo/apps/free-dom/src/${path}`)).toBe(false);
  });
});

describe('addOrigins', () => {
  it('imports the registry and the module’s own highlighted source', () => {
    const [registry, source] = (addOrigins('<p />;', file)?.code ?? '').split('\n');

    expect(registry).toMatch(/^import \{ at as __at \} from '\/.+\/element\.origins';$/);
    expect(source).toBe("import __src from './demo.tsx?highlight';");
  });

  it('wraps a JSX root', () => {
    expect(transformed('const a = <div>text</div>;')).toBe('const a = __at(<div>text</div>, __src, 1, 1);');
  });

  it('wraps a JSX child in braces, self-closing or not', () => {
    expect(transformed('const a = <div>\n  <br />\n</div>;')).toBe(
      'const a = __at(<div>\n  {__at(<br />, __src, 2, 2)}\n</div>, __src, 1, 1);'
    );
  });

  it('keeps siblings that touch apart', () => {
    expect(transformed('<><br /><hr /></>;')).toBe('<>{__at(<br />, __src, 1, 1)}{__at(<hr />, __src, 1, 1)}</>;');
  });

  it('ranges over the lines of an opening tag only', () => {
    expect(transformed("const a = (\n  <p\n    className='€'\n  >\n    −\n  </p>\n);")).toBe(
      "const a = (\n  __at(<p\n    className='€'\n  >\n    −\n  </p>, __src, 2, 4)\n);"
    );
  });

  it('leaves components and fragments alone', () => {
    expect(addOrigins('<><Show when={x} /><Tag /><a.b /></>;', file)).toBeNull();
  });

  it('wraps a factory call up to the end of its props', () => {
    const code = "import { div, output } from '@reely/dommy';\ndiv(\n  {\n    id: 'a',\n  },\n  output(count)\n);";

    expect(transformed(code)).toBe(
      "import { div, output } from '@reely/dommy';\n__at(div(\n  {\n    id: 'a',\n  },\n  __at(output(count), __src, 6, 6)\n), __src, 2, 5);"
    );
  });

  it('gives a factory call without props its own line', () => {
    expect(transformed("import { ul } from '@reely/dommy';\nbegin(ul());")).toBe(
      "import { ul } from '@reely/dommy';\nbegin(__at(ul(), __src, 2, 2));"
    );
  });

  it('ranges an `el` call over the props after its tag', () => {
    const code = "import { el } from './vanilla.dom';\nel('a', {\n  href: to,\n}, 'Home');";

    expect(transformed(code)).toBe(
      "import { el } from './vanilla.dom';\n__at(el('a', {\n  href: to,\n}, 'Home'), __src, 2, 4);"
    );
  });

  it('gives an `el` call without props the lines up to its tag', () => {
    const code = "import { el } from './vanilla.dom';\nel(\n  'ul',\n  ...rows\n);";

    expect(transformed(code)).toContain('__src, 2, 3)');
  });

  it('leaves capitalized imports and calls from elsewhere alone', () => {
    const code = "import { For } from '@reely/dommy';\nimport { div } from './other';\nFor(a); div();";

    expect(addOrigins(code, file)).toBeNull();
  });
});

describe('sourceOrigins', () => {
  it('leaves what is no demo alone', () => {
    const hook = sourceOrigins().transform as (code: string, id: string) => unknown;

    expect(hook('<p />;', '/repo/apps/free-dom/src/pages/docs/docs.page.tsx')).toBeNull();
  });
});
