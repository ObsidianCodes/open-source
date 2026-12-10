import type { Provider } from '@angular/core';
import { provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorDiffConfig = Record<string, never>;

/**
 * Scaffold only. Registers an empty 'diff' feature.
 * TODO: wire @codemirror/merge: diff options shared by <ngx-codemirror-diff> (MergeView) and unifiedMergeView().
 */
export function provideCodeMirrorDiffConfig(_config: CodeMirrorDiffConfig = {}): Provider[] {
  return provideCodeMirrorFeature('diff', () => []);
}
