import { Route } from '@angular/router';

/** One lazy child per page: each page owns its route (providers, title) in `pages/<page>/route.ts`. */
export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'editor' },
  { path: 'editor', loadChildren: () => import('./pages/editor/route') },
  { path: 'diff', loadChildren: () => import('./pages/diff/route') },
  { path: 'search', loadChildren: () => import('./pages/search/route') },
  { path: 'lint', loadChildren: () => import('./pages/lint/route') },
  { path: 'autocomplete', loadChildren: () => import('./pages/autocomplete/route') },
  { path: 'folding', loadChildren: () => import('./pages/folding/route') },
  { path: 'language', loadChildren: () => import('./pages/language/route') },
  { path: 'all-features', loadChildren: () => import('./pages/all-features/route') },
  { path: '**', redirectTo: 'editor' },
];
