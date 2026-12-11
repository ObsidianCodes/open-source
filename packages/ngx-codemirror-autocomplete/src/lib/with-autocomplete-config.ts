import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorAutocompleteConfig = Record<string, never>;

/**
 * Scaffold only. An empty 'autocomplete' feature, for `provideCodeMirrorConfig()`.
 * TODO: wire @codemirror/autocomplete: autocompletion({ override: sources }), closeBrackets(), snippets.
 */
export function withAutocompleteConfig(_config: CodeMirrorAutocompleteConfig = {}): CodeMirrorFeature<'autocomplete'> {
  return createCodeMirrorFeature('autocomplete');
}
