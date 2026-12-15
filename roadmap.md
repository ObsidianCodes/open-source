# Roadmap

One package, `@obsidiancodes/ngx-codemirror`: root entry + secondary entries. Design: `design/root-api.md`, `design/forms-and-diff-api.md`. Tracking: GitHub issues.

## Built

- [x] root: editor + handle, `provideCodeMirror` / `withExtensions` / `withTheme`, theme mode, sockets (panel, placeholder, hover tooltip + source)
- [x] `/forms`: field, signal forms + `[(value)]`
- [x] `/diff/unified`: editor, chunk controls, accept / reject
- [x] `/diff/split`: editor, per-side wrappers, revert control
- [x] `/search`: panel + parts
- [x] `/lint`: message template
- [x] `/autocomplete`: info box, row content
- [x] `/language`: fold placeholder, unfold

## Before v1.0

- [ ] Localization: phrases + Angular i18n (#18, triage)
- [ ] Theme: Tailwind v4 CSS variables from TS themes (#7)
- [ ] Docs
- [ ] Tests

## Triage

- [ ] Editor focus / blur signal (#16): only if native or use case proven
- [ ] Collab fit (#19): not a v1.0 goal
- [ ] Cursor tooltip (#20): not a v1.0 goal
- [ ] Inline widgets (#21): not a v1.0 goal
- [ ] Gutter markers (#22): not a v1.0 goal

## After v1.0

- [ ] Forms: `ControlValueAccessor`, reactive + template-driven (#17, low priority)
- [ ] Theme: `@uiw/codemirror-themes` settings adapter (#8, closed)

## Not packages anymore

Old per-package plan → now:

| Was | Now |
|---|---|
| `ngx-codemirror-view` | root |
| `ngx-codemirror-theme` | root: `withTheme()`, `CODE_MIRROR_THEME_MODE` |
| `ngx-codemirror-commands` | native: `keymap.of(...)` in `withExtensions` |
| `ngx-codemirror-diff` | `/diff/unified`, `/diff/split` |
| `ngx-codemirror-search`, `-lint`, `-autocomplete`, `-language` | secondary entries above |
| `ngx-codemirror-collab` | triage (#19) |
| `ngx-codemirror-i18n` | before v1.0 (#18) |
