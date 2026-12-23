/** What dommy's pages weigh it with: an app's real imports, bundled and minified. */
export const dommyBundles = {
  // the counter the comparison with other libraries weighs
  counterApp: "export { mount, signal } from '@reely/dommy'; export { jsx } from '@reely/dommy/jsx-runtime';",
  signalsOnly: "export { batch, computed, effect, signal } from '@reely/dommy';",
  jsxApp:
    "export { For, Show, mount, signal } from '@reely/dommy'; export { jsx, jsxs, Fragment } from '@reely/dommy/jsx-runtime';",
} as const;

export type DommyBundle = keyof typeof dommyBundles;
