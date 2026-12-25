// Checks the packed package the way a consumer gets it: `npm pack`, a clean project,
// `npm i` of the tarball, strict `tsc` in both JSX modes (with the README examples),
// then a bundle of each JSX runtime run in jsdom, the size limits of `shake.json`, publint and
// "Are the types wrong?".
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { gzipSync } from 'node:zlib';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { build } from 'esbuild';
import { JSDOM } from 'jsdom';

import { lintTarball } from '../../../scripts/package-lint.mjs';
import { checkShakeCases } from '../../../scripts/shake-cases.mjs';

const here = import.meta.dirname;
const packageDir = resolve(here, '..');
const tsc = resolve(packageDir, '../../node_modules/typescript/bin/tsc');
// the README names it: older releases lack `NoInfer`, which the router's types use
const oldestTypeScript = '5.4';
const work = mkdtempSync(join(tmpdir(), 'dommy-consumer-'));

const run = (command, args) => execFileSync(command, args, { cwd: work, encoding: 'utf8', stdio: 'pipe' });

try {
  const pack = (dir) =>
    execFileSync('npm', ['pack', '--silent', '--pack-destination', work], { cwd: dir, encoding: 'utf8' })
      .trim()
      .split('\n')
      .at(-1);
  const tarball = pack(packageDir);
  // the published @reely packages dommy depends on or takes as peers, and theirs (signals needs basics)
  const localDependencies = (dir, seen = new Set()) => {
    const { dependencies = {}, peerDependencies = {} } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
    const local = Object.keys({ ...dependencies, ...peerDependencies }).filter((name) => name.startsWith('@reely/'));
    for (const name of local) {
      const dependencyDir = resolve(packageDir, '..', name.slice('@reely/'.length));
      if (!seen.has(dependencyDir)) {
        seen.add(dependencyDir);
        localDependencies(dependencyDir, seen);
      }
    }
    return seen;
  };
  const readme = readFileSync(join(packageDir, 'README.md'), 'utf8');
  // and the other @reely packages the README uses beside dommy (a logger for its warnings)
  const usedInReadme = [...readme.matchAll(/from '@reely\/([\w-]+)/g)]
    .map(([, name]) => resolve(packageDir, '..', name))
    .filter((dir) => dir !== packageDir);
  const dependencyDirs = localDependencies(packageDir);
  for (const dir of usedInReadme) {
    dependencyDirs.add(dir);
    localDependencies(dir, dependencyDirs);
  }
  const dependencyTarballs = [...dependencyDirs].map((dir) => `./${pack(dir)}`);
  writeFileSync(join(work, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
  cpSync(join(here, 'src'), join(work, 'src'), { recursive: true });
  cpSync(join(here, 'tsconfig.json'), join(work, 'tsconfig.json'));
  // the standalone example must type-check against the package as it is now, not only as published
  cpSync(resolve(packageDir, '../../examples/todo/src/main.tsx'), join(work, 'src', 'example-todo.tsx'));
  for (const [index, [, code]] of [...readme.matchAll(/```tsx?\n([\s\S]*?)```/g)].entries()) {
    writeFileSync(join(work, 'src', `readme-${index}.tsx`), `${code}\nexport {};\n`);
  }
  // its @reely dependencies are packed too, so only the old TypeScript comes from the registry
  run('npm', [
    'install',
    '--no-audit',
    '--no-fund',
    '--registry',
    'https://registry.npmjs.org',
    `./${tarball}`,
    ...dependencyTarballs,
    `typescript@~${oldestTypeScript}`,
  ]);

  for (const jsx of ['react-jsx', 'react-jsxdev']) {
    run(process.execPath, [tsc, '-p', work, '--jsx', jsx]);
  }
  // the README's own tsconfig, as written, on the oldest TypeScript it promises
  const [, documented] = readme.match(/```json\n([\s\S]*?"jsxImportSource"[\s\S]*?)```/);
  writeFileSync(join(work, 'tsconfig.oldest.json'), JSON.stringify({ ...JSON.parse(documented), include: ['src'] }));
  run(process.execPath, [join(work, 'node_modules/typescript/bin/tsc'), '-p', 'tsconfig.oldest.json', '--noEmit']);

  const { window } = new JSDOM('<!doctype html><body></body>', { url: 'https://shop.example/' });
  for (const name of ['window', 'document', 'Node', 'Element', 'HTMLElement', 'SVGElement', 'Text', 'Comment']) {
    globalThis[name] = window[name];
  }
  globalThis.DocumentFragment = window.DocumentFragment;

  for (const jsxDev of [false, true]) {
    const outfile = join(work, `out/board-${jsxDev ? 'dev' : 'prod'}.js`);
    const options = {
      absWorkingDir: work,
      bundle: true,
      format: 'esm',
      jsx: 'automatic',
      jsxDev,
      jsxImportSource: '@reely/dommy',
      logLevel: 'error',
    };
    await build({ ...options, entryPoints: ['src/board.tsx'], outfile });
    const { start } = await import(pathToFileURL(outfile).href);
    const dispose = start(document.body);
    assert.match(document.body.innerHTML, /Leader: Bolt/);
    assert.equal(document.querySelectorAll('li').length, 2);
    assert.match(document.body.innerHTML, /--car-color: red/);
    dispose();
    assert.equal(document.body.innerHTML, '');

    // what a component returns that is not a node still renders, and stays bound
    const counterFile = join(work, `out/counter-${jsxDev ? 'dev' : 'prod'}.js`);
    await build({ ...options, entryPoints: ['src/counter.tsx'], outfile: counterFile });
    const { labelled } = await import(pathToFileURL(counterFile).href);
    const parent = document.createElement('div');
    labelled(parent);
    parent.querySelector('button').click();
    assert.equal(parent.innerHTML, '1<button>1</button>');
    // `on:` listens to the exact name, in both JSX transforms
    parent.querySelector('button').dispatchEvent(new window.Event('boost'));
    assert.equal(parent.innerHTML, '11<button>11</button>');

    // the router shows the page of the URL and follows `navigate` without loading a document
    for (const name of ['location', 'history', 'HTMLAnchorElement', 'MouseEvent', 'Event', 'AbortController']) {
      globalThis[name] = window[name];
    }
    const shopFile = join(work, `out/shop-${jsxDev ? 'dev' : 'prod'}.js`);
    await build({ ...options, entryPoints: ['src/shop.tsx'], outfile: shopFile });
    const shop = await import(pathToFileURL(shopFile).href);
    window.scrollTo = () => undefined;
    const stopShop = shop.start(document.body);
    await new Promise((done) => setTimeout(done, 0));
    assert.equal(document.querySelector('h1')?.textContent, 'Shop');
    shop.navigate('/orders/7');
    await new Promise((done) => setTimeout(done, 0));
    assert.equal(document.querySelector('h1')?.textContent, 'Order 7');
    stopShop();
    window.history.replaceState(null, '', '/');
  }
  // tree shaking: importing an entry and using nothing ships nothing, by pure code rather than by
  // annotations or `sideEffects: false`
  for (const entry of ['@reely/dommy', '@reely/dommy/jsx-runtime', '@reely/dommy/router']) {
    for (const ignoreAnnotations of [false, true]) {
      const { outputFiles: bare } = await build({
        stdin: { contents: `import '${entry}';`, resolveDir: work },
        absWorkingDir: work,
        bundle: true,
        format: 'esm',
        minify: true,
        ignoreAnnotations,
        write: false,
        logLevel: 'error',
      });
      assert.equal(bare[0].text.trim(), '', `importing ${entry} ships code (ignoreAnnotations: ${ignoreAnnotations})`);
    }
  }
  // tree shaking: an app that uses only signals ships no element factories
  writeFileSync(
    join(work, 'signals-only.ts'),
    "import { effect, signal } from '@reely/dommy';\neffect(() => signal(0).value);\n"
  );
  const { outputFiles } = await build({
    absWorkingDir: work,
    entryPoints: ['signals-only.ts'],
    bundle: true,
    format: 'esm',
    minify: true,
    write: false,
    logLevel: 'error',
  });
  const signalsOnly = outputFiles[0].text;
  assert.doesNotMatch(signalsOnly, /"abbr"|createElementNS/, 'a signals-only bundle keeps the element factories');
  console.log(`signals-only bundle: ${gzipSync(signalsOnly).length} B gzip`);

  await checkShakeCases(JSON.parse(readFileSync(join(here, 'shake.json'), 'utf8')), async (code, minify) => {
    const { outputFiles: bundled } = await build({
      stdin: { contents: code, resolveDir: work },
      absWorkingDir: work,
      bundle: true,
      format: 'esm',
      minify,
      write: false,
      logLevel: 'error',
    });
    return bundled[0].text;
  });
  await lintTarball(join(work, tarball));

  console.log(`@reely/dommy consumer check passed: ${tarball}`);
} catch (error) {
  // tsc and npm report on stdout
  console.error(error.stdout ?? '', error.stderr ?? '');
  throw error;
} finally {
  rmSync(work, { recursive: true, force: true });
}
