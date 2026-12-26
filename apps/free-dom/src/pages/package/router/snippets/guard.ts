import { defineRoutes, navigate } from '@reely/router';

declare const signedIn: () => boolean;
declare const accountPage: () => Node;
declare const loginPage: (next: string) => () => Node;

export const routes = defineRoutes({
  '/account': () => {
    if (signedIn()) {
      return accountPage;
    }
    // sends the reader to sign in. Returning nothing tries the next route, but the
    // redirect is the newer move, so what this one finds is never shown
    navigate('/login?next=/account', { replace: true });
    return undefined;
  },
  '/login': (_params, query) => {
    // `next` came from the address: follow it only within this site
    const next = new URL(query.get('next') ?? '/', location.origin);
    return loginPage(next.origin === location.origin ? `${next.pathname}${next.search}` : '/');
  },
});
