# Project instructions

## Workspace changes: Nx generators only

Any change to workspace projects goes through Nx generators. No hand-made scaffolding.

- Covers: new app/lib, secondary entry point, component/directive/service/pipe scaffold, move/rename/remove project.
- Load `nx-generate` skill first. Use `--dry-run` to preview.
- After generating: delete unwanted stubs (e.g. NgModule from `library-secondary-entry-point`; libs here have no NgModules), then edit.
- No fitting generator: stop, ask user. Don't replicate by hand.
- Hand edits fine for code inside existing files.
