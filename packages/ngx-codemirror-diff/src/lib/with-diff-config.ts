import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorDiffConfig = Record<string, never>;

/**
 * Scaffold only. An empty 'diff' feature, for `provideCodeMirrorConfig()`.
 * TODO: wire @codemirror/merge: diff options shared by <ngx-codemirror-diff> (MergeView) and unifiedMergeView().
 */
export function withDiffConfig(_config: CodeMirrorDiffConfig = {}): CodeMirrorFeature<'diff'> {
  return createCodeMirrorFeature('diff');
}
