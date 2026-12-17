---
description: 'What ngx-codemirror handles, and what it leaves to CodeMirror.'
---

# Scope

ngx-codemirror handles the Angular side of an editor. The editing features come from CodeMirror.

## What it does

- Creates the view after render and destroys it with the component.
- Configures editors through DI, at any injector level.
- Exposes editor state as signals.
- Renders Angular templates in panels, the placeholder, hover tooltips, lint messages, completion info and rows, fold placeholders, the search panel and diff controls.
- Connects CodeMirror to CSP nonces, `ErrorHandler`, signal forms, and `$localize` or your translation service.

## What it doesn't do

- Wrap extensions. Import `history()`, `linter()` or a language package from CodeMirror and pass it in.
- Rename things. `Text`, `EditorState`, `Command` and `TransactionSpec` are CodeMirror's types.
- Hide the view. `view()` gives you the raw `EditorView`.
- Put Angular content in the text itself. Inline widgets and gutter markers are [under consideration](/guide/roadmap#under-consideration).
- Two-way bind the document on `<ngx-code-mirror-editor>`. That would build a string on every keystroke. If you need a live value, use [`<ngx-code-mirror-field>`](/guide/forms).

To find the extension you need, see CodeMirror's [reference](https://codemirror.net/docs/ref/) and [examples](https://codemirror.net/examples/).
