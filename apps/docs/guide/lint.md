---
description: 'Your own template for lint diagnostic messages.'
---

# Lint messages

`ngxCodeMirrorLintMessage` is a template for lint messages. Import it from `@obsidiancodes/ngx-codemirror/lint`, which requires `@codemirror/lint`.

The linting itself comes from CodeMirror's `linter()`, in your configuration:

```ts
provideCodeMirror({}, withExtensions([linter(myLintSource), lintGutter()]))
```

## Template

The template is used in the text tooltip, the gutter tooltip and the lint panel. `let-diagnostic` is CodeMirror's `Diagnostic`, and it's typed.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorLintMessage let-diagnostic>
    <strong>{{ diagnostic.source }}</strong> {{ diagnostic.message }}
  </ng-template>
</ngx-code-mirror-editor>
```

## Things to know

- CodeMirror still renders what's around the message: severity styling, source label and action buttons.
- If you add the template later, it applies from the next lint run.
- A diagnostic that has its own `renderMessage` keeps using it.

<Example title="Lint message template" app="features" example="lint-message-template" />
