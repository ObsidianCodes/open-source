import type { Routes } from '@angular/router';
import { autocompletion } from '@codemirror/autocomplete';
import { angular } from '@codemirror/lang-angular';
import { defaultHighlightStyle, foldKeymap, syntaxHighlighting } from '@codemirror/language';
import { keymap } from '@codemirror/view';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';
import { FOLD_GUTTER } from '../../codemirror/demo-fold-gutter';
import { LanguagePage } from './language-page';

export default [
  {
    path: '',
    title: 'Language',
    component: LanguagePage,
    // Added to the app's. A real language package: highlighting, folding and completion come from it.
    providers: [
      provideCodeMirror(
        {},
        withExtensions([
          angular(),
          syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
          autocompletion(),
          FOLD_GUTTER,
          keymap.of(foldKeymap),
        ]),
      ),
    ],
  },
] satisfies Routes;
