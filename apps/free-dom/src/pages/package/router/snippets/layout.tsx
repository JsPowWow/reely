import type { ReelyNode } from '@reely/dommy';
import { defineRoutes, Router } from '@reely/dommy/router';

// a layout shared by a few screens is a plain component the routes call
const Settings = ({ children }: { children?: ReelyNode }): Node => (
  <div>
    <nav>
      <a href='/settings/profile'>Profile</a> <a href='/settings/billing'>Billing</a>
    </nav>
    {children}
  </div>
);

const routes = defineRoutes({
  '/settings/profile': () => (): Node => (
    <Settings>
      <h1>Profile</h1>
    </Settings>
  ),
  '/settings/billing': () => (): Node => (
    <Settings>
      <h1>Billing</h1>
    </Settings>
  ),
});

// open /settings/profile. What stands on every screen goes outside <Router>: it is built once and keeps its state
export const App = (): Node => (
  <>
    <header>Acme</header>
    <Router routes={routes} catch={(error): Node => <p role='alert'>{error.message}</p>} />
  </>
);
