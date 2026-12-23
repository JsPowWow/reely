// A package as a consumer gets it: packed with its @reely dependencies and peers, installed in a clean
// project, `consumer/*.ts` compiled (strict, no DOM lib unless `consumer/tsconfig.json` asks for one)
// and run, every `ts` and `tsx` block of the README compiled as a module of its own (with the DOM lib,
// not run; any other fence language is not checked), then tree shaking checked: a bare import ships
// nothing, and `consumer/shake.json` names are declared `once` or are `absent`.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

import { build } from 'esbuild';

const packageDir = process.cwd();
const packagesDir = resolve(packageDir, '..');
const tsc = resolve(packagesDir, '../node_modules/typescript/bin/tsc');
const manifest = JSON.parse(readFileSync(join(packageDir, 'package.json'), 'utf8'));
const work = mkdtempSync(join(tmpdir(), 'reely-consumer-'));

const run = (command, args, cwd = work) => execFileSync(command, args, { cwd, encoding: 'utf8', stdio: 'pipe' });

const withLocalDependencies = (dir, seen = new Set()) => {
  if (seen.has(dir)) {
    return seen;
  }
  seen.add(dir);
  const { dependencies = {}, peerDependencies = {} } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  // a peer (`@reely/signals`: one reactive graph per app) is packed too, never fetched from a registry
  const local = Object.keys({ ...dependencies, ...peerDependencies }).filter((name) => name.startsWith('@reely/'));
  for (const name of local) {
    withLocalDependencies(join(packagesDir, name.slice('@reely/'.length)), seen);
  }
  return seen;
};

try {
  const shakeFile = join(packageDir, 'consumer', 'shake.json');
  // a package whose types name a platform global (`AbortSignal`) states the lib its consumer has
  const tsconfigFile = join(packageDir, 'consumer', 'tsconfig.json');
  const { compilerOptions: ownOptions = {} } = existsSync(tsconfigFile)
    ? JSON.parse(readFileSync(tsconfigFile, 'utf8'))
    : {};
  const shakeCases = existsSync(shakeFile) ? JSON.parse(readFileSync(shakeFile, 'utf8')) : [];
  const examples = [...readFileSync(join(packageDir, 'README.md'), 'utf8').matchAll(/^```(tsx?)\n([\s\S]*?)^```$/gm)];
  assert.ok(examples.length > 0, 'the README has no ```ts example');
  // the other @reely packages a case or an example uses together with this one
  const usedTogether = [...shakeCases.map(({ code }) => code), ...examples.map(([, , code]) => code)].flatMap((code) =>
    [...code.matchAll(/['"`]@reely\/([\w-]+)(?=['"`/])/g)].map(([, dir]) => dir)
  );
  const packageDirs = new Set();
  for (const dir of [packageDir, ...usedTogether.map((name) => join(packagesDir, name))]) {
    withLocalDependencies(dir, packageDirs);
  }
  const tarballs = [...packageDirs].map(
    (dir) => `./${run('npm', ['pack', '--silent', '--pack-destination', work], dir).trim().split('\n').at(-1)}`
  );
  writeFileSync(join(work, 'package.json'), JSON.stringify({ name: 'consumer', private: true, type: 'module' }));
  cpSync(join(packageDir, 'consumer'), join(work, 'src'), { recursive: true, filter: (from) => !from.endsWith('.json') });
  writeFileSync(
    join(work, 'tsconfig.json'),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        target: 'es2022',
        module: 'nodenext',
        lib: ['es2022'],
        types: [],
        outDir: 'out',
        rootDir: 'src',
        ...ownOptions,
      },
      include: ['src'],
    })
  );
  run('npm', ['install', '--no-audit', '--no-fund', '--registry', 'https://registry.npmjs.org', ...tarballs]);
  run(process.execPath, [tsc, '-p', work]);
  mkdirSync(join(work, 'readme'));
  examples.forEach(([, language, code], index) =>
    writeFileSync(join(work, 'readme', `example-${index}.${language}`), `${code}\nexport {};\n`)
  );
  writeFileSync(
    join(work, 'tsconfig.readme.json'),
    JSON.stringify({
      extends: './tsconfig.json',
      // an example is an app's code, so it has the DOM; JSX in a README is dommy's
      compilerOptions: {
        lib: ['es2022', 'dom', 'dom.iterable'],
        jsx: 'react-jsx',
        jsxImportSource: '@reely/dommy',
        noEmit: true,
        rootDir: '.',
      },
      include: ['readme'],
    })
  );
  run(process.execPath, [tsc, '-p', join(work, 'tsconfig.readme.json')]);
  for (const file of readdirSync(join(work, 'out')).filter((name) => name.endsWith('.js'))) {
    run(process.execPath, [join(work, 'out', file)]);
  }

  const bundle = async (code, minify) => {
    const { outputFiles } = await build({
      stdin: { contents: code, resolveDir: work, loader: 'ts' },
      absWorkingDir: work,
      bundle: true,
      format: 'esm',
      minify,
      write: false,
      logLevel: 'error',
    });
    return outputFiles[0].text;
  };
  // every entry, and with ignoreAnnotations: pure code, not just `sideEffects: false`
  const entries = Object.keys(manifest.exports ?? { '.': '' })
    .filter((subpath) => subpath !== './package.json')
    .map((subpath) => manifest.name + subpath.slice(1));
  for (const [entry, ignoreAnnotations] of entries.flatMap((entry) => [[entry, false], [entry, true]])) {
    const { outputFiles } = await build({
      stdin: { contents: `import '${entry}';`, resolveDir: work },
      absWorkingDir: work,
      bundle: true,
      format: 'esm',
      minify: true,
      ignoreAnnotations,
      write: false,
      logLevel: 'error',
    });
    assert.equal(outputFiles[0].text.trim(), '', `importing ${entry} ships code (ignoreAnnotations: ${ignoreAnnotations})`);
  }
  for (const { name, code, absent = [], once = [] } of shakeCases) {
    const text = await bundle(code, false);
    const declarations = (declared) =>
      text.match(new RegExp(`\\b(?:var|let|const|function|class) ${declared}\\d*\\b`, 'g'))?.length ?? 0;
    for (const declared of absent) {
      assert.equal(declarations(declared), 0, `${name}: the bundle declares ${declared}`);
    }
    for (const declared of once) {
      assert.equal(declarations(declared), 1, `${name}: the bundle declares ${declared} not exactly once`);
    }
    console.log(`${name}: ${gzipSync(await bundle(code, true)).length} B gzip`);
  }
  console.log(`${manifest.name} consumer check passed: ${tarballs.join(', ')}`);
} catch (error) {
  // tsc and npm report on stdout
  console.error(error.stdout ?? '', error.stderr ?? '');
  throw error;
} finally {
  rmSync(work, { recursive: true, force: true });
}
