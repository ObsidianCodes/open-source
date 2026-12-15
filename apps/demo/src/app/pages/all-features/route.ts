import type { Routes } from '@angular/router';
import { foldGutter, foldKeymap } from '@codemirror/language';
import { lintGutter, lintKeymap } from '@codemirror/lint';
import { highlightSelectionMatches, searchKeymap } from '@codemirror/search';
import { keymap } from '@codemirror/view';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';
import { withSplitDiff } from '@obsidiancodes/ngx-codemirror/diff/split';
import { withUnifiedDiff } from '@obsidiancodes/ngx-codemirror/diff/unified';
import { demoCompletion } from '../../codemirror/demo-completion';
import { demoBraceFolding } from '../../codemirror/demo-folding';
import { DEMO_LINT } from '../../codemirror/demo-lint';
import { AllFeaturesPage } from './all-features-page';

export default [
  {
    path: '',
    title: 'All features',
    component: AllFeaturesPage,
    // Added to the app's: every editor on the page has search, lint, completion and folding.
    providers: [
      provideCodeMirror(
        {},
        withExtensions([
          DEMO_LINT,
          lintGutter(),
          demoCompletion,
          demoBraceFolding,
          foldGutter({ openText: '▾', closedText: '▸' }),
          highlightSelectionMatches(),
          keymap.of([...searchKeymap, ...lintKeymap, ...foldKeymap]),
        ]),
        withUnifiedDiff({ collapseUnchanged: { margin: 2 } }),
        withSplitDiff({ collapseUnchanged: { margin: 2 }, revertControls: 'a-to-b' }),
      ),
    ],
  },
] satisfies Routes;
