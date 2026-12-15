import type { Routes } from '@angular/router';
import { foldGutter, foldKeymap } from '@codemirror/language';
import { keymap } from '@codemirror/view';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';
import { demoBraceFolding } from '../../codemirror/demo-folding';
import { FoldingPage } from './folding-page';

export default [
  {
    path: '',
    title: 'Folding',
    component: FoldingPage,
    // Added to the app's. The gutter is plain config: its look is `foldGutter()`'s options and CSS.
    providers: [
      provideCodeMirror(
        {},
        withExtensions([
          demoBraceFolding,
          foldGutter({ openText: '▾', closedText: '▸' }),
          keymap.of(foldKeymap),
        ]),
      ),
    ],
  },
] satisfies Routes;
