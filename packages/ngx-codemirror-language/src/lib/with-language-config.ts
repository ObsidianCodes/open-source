import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorLanguageConfig = Record<string, never>;

/**
 * Scaffold only. An empty 'language' feature, for `provideCodeMirrorConfig()`.
 * TODO: wire @codemirror/language: language registry (LanguageDescription[]), lazy load, syntaxHighlighting, folding, bracketMatching.
 */
export function withLanguageConfig(_config: CodeMirrorLanguageConfig = {}): CodeMirrorFeature<'language'> {
  return createCodeMirrorFeature('language');
}
