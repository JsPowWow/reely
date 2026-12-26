import { Router } from '@reely/dommy/router';
import type { Routes } from '@reely/dommy/router';

declare const routes: Routes<() => Node>;

export const App = (): Node => (
  // answers with what to render
  <Router routes={routes} catch={(error): Node => <p role='alert'>{error.message}</p>} />
);
