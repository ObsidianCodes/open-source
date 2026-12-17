---
description: 'What ngx-codemirror does, and what it leaves to CodeMirror.'
---

# Scope

ngx-codemirror is an adapter. Its job is to make CodeMirror comfortable to use from Angular, and it deliberately stops short of being an abstraction layer over CodeMirror.

## What it does

- Ties the editor to Angular's lifecycle. The view is created after render and destroyed along with the component.
- Lets you configure editors through DI, at any injector level.
- Exposes editor state as signals.
- Lets you use Angular templates wherever CodeMirror takes a DOM element: panels, tooltips, lint messages, completion info, fold placeholders and diff controls.
- Connects CodeMirror to the rest of Angular: CSP nonces, `ErrorHandler`, signal forms, and `$localize` or your translation service.

## What it doesn't do

- Wrap CodeMirror's extensions. `history()`, `lineNumbers()`, `linter()` and the language packages are imported from CodeMirror and passed in as they are.
- Rename CodeMirror's concepts. `Text`, `EditorState`, `Command` and `TransactionSpec` are CodeMirror's types, used directly.
- Hide the view. When you need the raw `EditorView`, `view()` hands it to you.
- Two-way bind the document on `<ngx-code-mirror-editor>`. Building a string on every keystroke is wasteful with large documents. If you do need a live value, use [`<ngx-code-mirror-field>`](/guide/forms).

## A rule of thumb

If your question is "which extension do I need?", CodeMirror's own documentation has the answer. These docs are about how to use it from Angular.

- CodeMirror reference: [codemirror.net/docs/ref](https://codemirror.net/docs/ref/)
- CodeMirror examples: [codemirror.net/examples](https://codemirror.net/examples/)

## What's coming

Scope describes what the library is for, and that won't change. Features that fit inside it but aren't built yet are listed on the [Roadmap](/guide/roadmap).
