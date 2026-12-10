import type { Provider } from '@angular/core';
import { provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorCollabConfig = Record<string, never>;

/**
 * Scaffold only. Registers an empty 'collab' feature.
 * TODO: wire @codemirror/collab: collab({ startVersion, clientID }), Angular bridge to sendable/received updates.
 */
export function provideCodeMirrorCollabConfig(_config: CodeMirrorCollabConfig = {}): Provider[] {
  return provideCodeMirrorFeature('collab', () => []);
}
