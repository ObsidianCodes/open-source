import { Route } from '@angular/router';

/** One lazy child per page: each page owns its route (providers, title) in `pages/<page>/route.ts`. */
export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'editor' },
  { path: 'editor', loadChildren: () => import('./pages/editor/route') },
  { path: 'diff', loadChildren: () => import('./pages/diff/route') },
  { path: '**', redirectTo: 'editor' },
];
