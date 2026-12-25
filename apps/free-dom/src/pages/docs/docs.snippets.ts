// The code the docs pages show beside their prose, highlighted at build time.
export { default as derivationSource } from './snippets/advanced.derivation.ts?highlight';
export { default as errorsSource } from './snippets/advanced.errors.ts?highlight';
export { default as granularitySource } from './snippets/advanced.granularity.ts?highlight';
export { default as forecastSource } from './snippets/async.forecast.tsx?highlight';
export { default as listsSource } from './snippets/lists.inbox.tsx?highlight';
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
// the testing recipe is the spec that runs
export { default as testingSource } from './demos/testing/ticket.total.spec.tsx?highlight';
