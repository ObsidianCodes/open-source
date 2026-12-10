import type { Provider } from '@angular/core';
import { provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorCommandsConfig = Record<string, never>;

/**
 * Scaffold only. Registers an empty 'commands' feature.
 * TODO: wire @codemirror/commands: history(), keymap.of([...defaultKeymap, ...historyKeymap]), indentWithTab.
 */
export function provideCodeMirrorCommandsConfig(
  _config: CodeMirrorCommandsConfig = {},
): Provider[] {
  return provideCodeMirrorFeature('commands', () => []);
}
