---
description: 'Your own template for lint diagnostic messages.'
---

# Lint messages

This page uses `@obsidiancodes/ngx-codemirror/lint`, which requires `@codemirror/lint`.

The linting itself is done by CodeMirror's `linter()`, set up in your configuration. This entry point only changes how the messages look.

```ts
provideCodeMirror({}, withExtensions([linter(myLintSource), lintGutter()]))
```

## Template

`ngxCodeMirrorLintMessage` controls how a diagnostic's message is rendered, everywhere CodeMirror shows it:

- the tooltip over the text,
- the gutter tooltip, and
- the lint panel.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorLintMessage let-diagnostic>
    <strong>{{ diagnostic.source }}</strong> {{ diagnostic.message }}
  </ng-template>
</ngx-code-mirror-editor>
```

`let-diagnostic` is CodeMirror's `Diagnostic`, and it's typed.

## Things to know

- Everything around the message, such as the severity styling, the source label and action buttons, is still rendered by CodeMirror.
- The template applies to diagnostics created while it exists. Once it's removed, new diagnostics go back to CodeMirror's plain text.
- A diagnostic that has its own `renderMessage` keeps using it.

<Example title="Lint message template" app="features" example="lint-message-template" />
