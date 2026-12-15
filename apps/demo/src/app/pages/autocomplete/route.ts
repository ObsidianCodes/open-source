import type { Routes } from '@angular/router';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';
import { demoCompletion } from '../../codemirror/demo-completion';
import { AutocompletePage } from './autocomplete-page';

export default [
  {
    path: '',
    title: 'Autocomplete',
    component: AutocompletePage,
    // Added to the app's. Native completion, as it comes: the page's templates only add what it shows.
    providers: [provideCodeMirror({}, withExtensions([demoCompletion]))],
  },
] satisfies Routes;
