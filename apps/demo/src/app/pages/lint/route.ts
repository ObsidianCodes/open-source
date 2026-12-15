import type { Routes } from '@angular/router';
import { lintGutter, lintKeymap } from '@codemirror/lint';
import { keymap } from '@codemirror/view';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';
import { DEMO_LINT } from '../../codemirror/demo-lint';
import { LintPage } from './lint-page';

export default [
  {
    path: '',
    title: 'Lint',
    component: LintPage,
    // Added to the app's. Native lint, as it comes: the page's template only replaces how a message looks.
    providers: [
      provideCodeMirror({}, withExtensions([DEMO_LINT, lintGutter(), keymap.of(lintKeymap)])),
    ],
  },
] satisfies Routes;
