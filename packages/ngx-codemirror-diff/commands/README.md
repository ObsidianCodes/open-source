# @obsidiancodes/ngx-codemirror-diff/commands

Diff key bindings for `withDiffConfig()`: `useCustomDiffKeyMap()`, `useCustomDiffKeyMapFn()`.

- No default: CodeMirror defines no diff key map.
- Commands: import from `@codemirror/merge` (`goToNextChunk`, `goToPreviousChunk`, `acceptChunk`, `rejectChunk`). Not wrapped.
- `Fn` form: runs in injection context, to wrap execution with services. CodeMirror still runs commands.
- Active per editor, only while diff on. High precedence.
