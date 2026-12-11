# Project instructions

## Workspace changes: Nx generators only

Any change to workspace projects goes through Nx generators. No hand-made scaffolding.

- Covers: new app/lib, secondary entry point, component/directive/service/pipe scaffold, move/rename/remove project.
- Load `nx-generate` skill first. Use `--dry-run` to preview.
- After generating: delete unwanted stubs (e.g. NgModule from `library-secondary-entry-point`; libs here have no NgModules), then edit.
- No fitting generator: stop, ask user. Don't replicate by hand.
- Hand edits fine for code inside existing files.

## Adapter scope

Wrap only what Angular changes. CodeMirror stays in control.

- Wrap: lifecycle (mount/destroy), DI config, CodeMirror state ↔ signals, value/forms binding, template-owned per-instance data (e.g. diff `original`).
- Configuration → `with*()` values + `use*()` features (classes, fns run in injection context). Includes key maps/commands: users tap into execution, CodeMirror still runs them.
- No wrappers for CodeMirror functions/commands (`acceptChunk`, `undo`, `openSearchPanel`...). Users import from `@codemirror/*`, call via `runWithView()` or bind via `use*()` key maps.
