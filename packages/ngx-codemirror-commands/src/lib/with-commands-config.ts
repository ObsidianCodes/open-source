import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** TODO(api): shape TBD. */
export type CodeMirrorCommandsConfig = Record<string, never>;

/**
 * Scaffold only. An empty 'commands' feature, for `provideCodeMirrorConfig()`.
 * TODO: wire @codemirror/commands: history(), keymap.of([...defaultKeymap, ...historyKeymap]), indentWithTab.
 */
export function withCommandsConfig(_config: CodeMirrorCommandsConfig = {}): CodeMirrorFeature<'commands'> {
  return createCodeMirrorFeature('commands');
}
