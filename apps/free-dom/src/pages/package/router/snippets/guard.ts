import { defineRoutes, navigate } from '@reely/router';

declare const signedIn: () => boolean;
declare const accountPage: () => Node;
declare const loginPage: (next: string) => () => Node;

export const routes = defineRoutes({
  '/account': () => {
    if (signedIn()) {
      return accountPage;
    }
    // sends the reader to sign in; returning nothing tries the next route
    navigate('/login?next=/account', { replace: true });
    return undefined;
  },
  '/login': (_params, query) => loginPage(query.get('next') ?? '/'),
});
