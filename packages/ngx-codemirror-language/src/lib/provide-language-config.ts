import type { Provider } from '@angular/core';
import { provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorLanguageConfig = Record<string, never>;

/**
 * Scaffold only. Registers an empty 'language' feature.
 * TODO: wire @codemirror/language: language registry (LanguageDescription[]), lazy load, syntaxHighlighting, folding, bracketMatching.
 */
export function provideCodeMirrorLanguageConfig(
  _config: CodeMirrorLanguageConfig = {},
): Provider[] {
  return provideCodeMirrorFeature('language', () => []);
}
