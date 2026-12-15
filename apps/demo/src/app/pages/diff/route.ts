import type { Routes } from '@angular/router';
import { provideCodeMirror } from '@obsidiancodes/ngx-codemirror';
import { withSplitDiff } from '@obsidiancodes/ngx-codemirror/diff/split';
import { withUnifiedDiff } from '@obsidiancodes/ngx-codemirror/diff/unified';
import { DiffPage } from './diff-page';

export default [
  {
    path: '',
    title: 'Diff',
    component: DiffPage,
    // Added to the app's: extensions and theme stay.
    providers: [
      provideCodeMirror(
        {},
        withUnifiedDiff({ collapseUnchanged: { margin: 2 } }),
        withSplitDiff({ collapseUnchanged: { margin: 2 }, revertControls: 'a-to-b' }),
      ),
    ],
  },
] satisfies Routes;
