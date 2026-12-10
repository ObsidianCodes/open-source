import type { Provider } from '@angular/core';
import { provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorSearchConfig = Record<string, never>;

/**
 * Scaffold only. Registers an empty 'search' feature.
 * TODO: wire @codemirror/search: search(), keymap.of(searchKeymap), highlightSelectionMatches().
 */
export function provideCodeMirrorSearchConfig(_config: CodeMirrorSearchConfig = {}): Provider[] {
  return provideCodeMirrorFeature('search', () => []);
}
