import type { Routes } from '@angular/router';
import { provideCodeMirrorConfig } from '@obsidiancodes/ngx-codemirror';
import { withDiffConfig } from '@obsidiancodes/ngx-codemirror-diff';
import { EditorDiffPage } from './editor-diff-page';
import { UnifiedDiffPage } from './unified-diff-page';

/** One route per diff mode. Each mode is its own entry point, so each page only loads its own code. */
export default [
  { path: '', pathMatch: 'full', redirectTo: 'unified' },

  // Unified: one editor, `ngxUnifiedDiff` directive on <ngx-codemirror-field>.
  {
    path: 'unified',
    title: 'Diff editor: Unified',
    data: {
      description:
        'ngxUnifiedDiff on <ngx-codemirror-field>. Route defaults: withDiffConfig({ collapseUnchanged: { margin: 2, minSize: 4 } }). Checkboxes: per-instance ngxUnifiedDiffOptions.',
    },
    component: UnifiedDiffPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2 },
        withDiffConfig({ collapseUnchanged: { margin: 2, minSize: 4 } }),
      ),
    ],
  },

  // Split: placeholder until <ngx-codemirror-diff> (MergeView) exists.
  { path: 'split', title: 'Diff editor: Split', component: EditorDiffPage },
] satisfies Routes;
