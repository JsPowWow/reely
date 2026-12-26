// The code the docs pages show beside their prose, highlighted at build time.
import { packages } from '../../measure/measures';

export { default as batchSource } from './snippets/advanced.batch.ts?highlight';
export { default as cycleSource } from './snippets/advanced.cycle.ts?highlight';
export { default as errorsSource } from './snippets/advanced.errors.ts?highlight';
export { default as granularitySource } from './snippets/advanced.granularity.ts?highlight';
export { default as nodesSource } from './snippets/advanced.nodes.tsx?highlight';
export { default as ownerSource } from './snippets/advanced.owner.tsx?highlight';
export { default as persistedSource } from './snippets/advanced.persisted.ts?highlight';
export { default as searchSource } from './snippets/advanced.search.tsx?highlight';
export { default as selfWriteSource } from './snippets/advanced.self.write.ts?highlight';
export { default as untrackedSource } from './snippets/advanced.untracked.ts?highlight';
export { default as widgetSource } from './snippets/advanced.widget.tsx?highlight';
export { default as aboutPageSource } from './snippets/about.page.tsx?highlight';
export { default as forecastSource } from './snippets/async.forecast.tsx?highlight';
export { default as factoriesSource } from './snippets/elements.factories.tsx?highlight';
export { default as listsTableSource } from './snippets/lists.table.tsx?highlight';
export { default as listsSource } from './snippets/lists.inbox.tsx?highlight';
export { default as productsSpecSource } from './snippets/products.search.spec.tsx?highlight';
export { default as productsSource } from './snippets/products.search.tsx?highlight';
export { default as routingAnchorSource } from './snippets/routing.anchor.tsx?highlight';
export { default as routingSource } from './snippets/routing.app.tsx?highlight';
export { default as signalsSource } from './snippets/signals.api.ts?highlight';
export { default as mountSource } from './snippets/start.mount.tsx?highlight';
/** As the dommy README gives it: TypeScript 5.x resolves `jsx-runtime` only with the module options. */
export const tsconfigText = `{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "strict": true,
    "jsx": "react-jsx",
    "jsxImportSource": "@reely/dommy"
  }
}`;
/** A whole page with no bundler: esm.sh serves the published package and resolves its dependencies. */
export const noBuildText = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Tickets</title>
  <script type="importmap">
    { "imports": { "@reely/dommy": "https://esm.sh/@reely/dommy@${packages.dommy.version}" } }
  </script>
</head>
<body>
  <script type="module">
    import { computed, input, label, mount, output, p, signal } from '@reely/dommy';

    const count = signal(2);
    const total = computed(() => count.value * 12);

    mount(document.body, () =>
      p(
        label(
          'Tickets ',
          input({
            type: 'number',
            min: '0',
            value: count.peek(),
            onInput: (event) => (count.value = Number(event.currentTarget.value)),
          })
        ),
        ' Total: €',
        output(total)
      )
    );
  </script>
</body>
</html>`;
// the testing recipe is the spec that runs
export { default as testingSource } from './demos/testing/ticket.total.spec.tsx?highlight';
