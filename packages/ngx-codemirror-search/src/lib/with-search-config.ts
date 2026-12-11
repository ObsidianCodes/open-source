import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorSearchConfig = Record<string, never>;

/**
 * Scaffold only. An empty 'search' feature, for `provideCodeMirrorConfig()`.
 * TODO: wire @codemirror/search: search(), keymap.of(searchKeymap), highlightSelectionMatches().
 */
export function withSearchConfig(_config: CodeMirrorSearchConfig = {}): CodeMirrorFeature<'search'> {
  return createCodeMirrorFeature('search');
}
