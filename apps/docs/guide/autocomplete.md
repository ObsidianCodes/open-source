---
description: 'The completion info box, and your own content in each completion row.'
---

# Autocomplete

Two templates for the completion list. Import them from `@obsidiancodes/ngx-codemirror/autocomplete`, which requires `@codemirror/autocomplete`.

Completion itself comes from CodeMirror's `autocompletion()`, in your configuration:

```ts
provideCodeMirror({}, withExtensions([autocompletion({ override: [mySource] })]))
```

In both, `let-completion` is CodeMirror's `Completion`, and it's typed.

## Info box

`ngxCodeMirrorCompletionInfo` renders the box next to the selected completion.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorCompletionInfo let-completion>
    <strong>{{ completion.label }}</strong> {{ completion.detail }}
  </ng-template>
</ngx-code-mirror-editor>
```

It replaces CodeMirror's own box, which only shows for completions with `info`. Yours shows for **every** completion. It has the same position and classes, so themes style it the same way.

<Example title="Completion info box" app="features" example="completion-info-box" />

## Row content

`ngxCodeMirrorCompletionOption` adds content to each row.

```html
<ng-template ngxCodeMirrorCompletionOption [position]="90" let-completion>
  @if (completion.boost) { <b>★</b> }
</ng-template>
```

| Input | Type | What it does |
| --- | --- | --- |
| `position` | `number`, required | Where the content goes. CodeMirror's icon is at 20, the label at 50 and the detail at 80. |

You can use several, each at its own position.

<Example title="Completion row content" app="features" example="completion-row-content" />
