import { Route } from '@angular/router';

export const appRoutes: Route[] = [
  { path: '', pathMatch: 'full', redirectTo: 'editor' },
  {
    path: 'editor',
    title: 'Editor',
    loadComponent: () => import('./pages/editor/editor-page').then((m) => m.EditorPage),
  },
  {
    path: 'editor-diff',
    title: 'Diff editor',
    loadComponent: () =>
      import('./pages/editor-diff/editor-diff-page').then((m) => m.EditorDiffPage),
  },
  { path: '**', redirectTo: 'editor' },
];
