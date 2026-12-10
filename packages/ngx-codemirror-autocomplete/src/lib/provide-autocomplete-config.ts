import type { Provider } from '@angular/core';
import { provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorAutocompleteConfig = Record<string, never>;

/**
 * Scaffold only. Registers an empty 'autocomplete' feature.
 * TODO: wire @codemirror/autocomplete: autocompletion({ override: sources }), closeBrackets(), snippets.
 */
export function provideCodeMirrorAutocompleteConfig(
  _config: CodeMirrorAutocompleteConfig = {},
): Provider[] {
  return provideCodeMirrorFeature('autocomplete', () => []);
}
