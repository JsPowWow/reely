import baseConfig from '../../eslint.config.mjs';

export default [
  ...baseConfig,
  {
    ignores: ['**/out-tsc'],
  },
  {
    // `vite` exports only ESM, which the resolver cannot follow; queries (`./step.ts?highlight`) and `virtual:` modules are resolved by Vite plugins; typecheck resolves them.
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'import-x/no-unresolved': ['error', { ignore: ['^vite$', '\\?highlight$', '^@reely/[\\w-]+/', '^virtual:'] }],
    },
  },
  {
    // The registries import every demo and its source, two modules per page.
    files: [
      'src/pages/evolution/evolution.steps.ts',
      'src/pages/docs/docs.topics.tsx',
      'src/pages/docs/advanced.examples.tsx',
      'src/pages/docs/first.app.examples.tsx',
      'src/pages/docs/docs.snippets.ts',
      'src/pages/package/package.examples.tsx',
      'src/pages/package/router.examples.tsx',
      'src/pages/package/package.starts.ts',
      // renders every page that has a demo
      'src/demo/demo.origins.spec.tsx',
      // points at three demos, each beside its source
      'src/demo/demo.pointing.spec.tsx',
      // takes each page's head from its module
      'src/site/site.pages.ts',
    ],
    rules: {
      'import-x/max-dependencies': 'off',
    },
  },
  {
    // A page composes the site's header, pager and meter with its own content; the memory game its board, dialogs, machine and clock.
    files: ['src/**/*.page.tsx', 'src/pages/games/memory/memory.game.tsx'],
    rules: {
      'import-x/max-dependencies': ['error', { max: 15, ignoreTypeImports: true }],
    },
  },
];
