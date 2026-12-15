import type { Routes } from '@angular/router';
import { highlightSelectionMatches, search, searchKeymap } from '@codemirror/search';
import { keymap } from '@codemirror/view';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';
import { SearchPage } from './search-page';

export default [
  {
    path: '',
    title: 'Search',
    component: SearchPage,
    // Added to the app's. Native search, as it comes: the page's panel only replaces how it looks.
    providers: [
      provideCodeMirror(
        {},
        withExtensions([
          search({ top: true }),
          highlightSelectionMatches(),
          keymap.of(searchKeymap),
        ]),
      ),
    ],
  },
] satisfies Routes;
