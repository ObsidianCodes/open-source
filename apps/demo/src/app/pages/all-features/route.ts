import type { Routes } from '@angular/router';
import { lintGutter, lintKeymap } from '@codemirror/lint';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { keymap } from '@codemirror/view';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';
import { withSplitDiff } from '@obsidiancodes/ngx-codemirror/diff/split';
import { withUnifiedDiff } from '@obsidiancodes/ngx-codemirror/diff/unified';
import { DEMO_LINT } from '../../codemirror/demo-lint';
import { AllFeaturesPage } from './all-features-page';

export default [
  {
    path: '',
    title: 'All features',
    component: AllFeaturesPage,
    // Added to the app's: every editor on the page has search and lint.
    providers: [
      provideCodeMirror(
        {},
        withExtensions([
          DEMO_LINT,
          lintGutter(),
          highlightSelectionMatches(),
          keymap.of([...searchKeymap, ...lintKeymap]),
        ]),
        withUnifiedDiff({ collapseUnchanged: { margin: 2 } }),
        withSplitDiff({ collapseUnchanged: { margin: 2 }, revertControls: 'a-to-b' }),
      ),
    ],
  },
] satisfies Routes;
