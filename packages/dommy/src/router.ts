// The router ships as its own entry, `@reely/dommy/router`: an app without one ships none of it.
export {
  currentPath,
  currentQuery,
  defineRoutes,
  followLinks,
  href,
  memoryHistory,
  navigate,
  pageLoading,
} from '@reely/router';
export type { HrefParams, NavigateOptions, PageOf, ParamsOf, RouterHistory, RouteTable, Shown } from '@reely/router';
export { Router, type RouterProps } from './lib/router/router.flow';
export type { Page, RouteAnswer, Routes } from './lib/router/router.types';
