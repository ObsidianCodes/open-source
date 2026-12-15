# Project instructions

## Workspace changes: Nx generators only

Any change to workspace projects goes through Nx generators. No hand-made scaffolding.

- Load `nx-generate` skill first. Use `--dry-run` to preview.
- After generating: delete unwanted stubs (e.g. NgModule from `library-secondary-entry-point`; libs here have no NgModules), then edit.
- No fitting generator: stop, ask user. Don't replicate by hand.
- Hand edits fine for code inside existing files.

## Adapter scope

This adapter wraps codemirror to provide ergonomic integration with Angular
it is not an abstraction layer over CodeMirror itself.

## Working with Angular

use the angular-developer skill whenever you work with Angular.
for directives use Angular's directive composition API
