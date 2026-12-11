import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorCollabConfig = Record<string, never>;

/**
 * Scaffold only. An empty 'collab' feature, for `provideCodeMirrorConfig()`.
 * TODO: wire @codemirror/collab: collab({ startVersion, clientID }), Angular bridge to sendable/received updates.
 */
export function withCollabConfig(_config: CodeMirrorCollabConfig = {}): CodeMirrorFeature<'collab'> {
  return createCodeMirrorFeature('collab');
}
