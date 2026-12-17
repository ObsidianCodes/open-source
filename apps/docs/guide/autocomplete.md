---
description: 'The completion info box, and your own content in each completion row.'
---

# Autocomplete

This page uses `@obsidiancodes/ngx-codemirror/autocomplete`, which requires `@codemirror/autocomplete`.

Completion itself comes from CodeMirror's `autocompletion()` and your completion sources, set up in your configuration. This entry point lets you add templates to the completion list.

```ts
provideCodeMirror({}, withExtensions([autocompletion({ override: [mySource] })]))
```

In both templates below, `let-completion` is CodeMirror's `Completion`, and it's typed.

## Info box

`ngxCodeMirrorCompletionInfo` renders the box next to the selected completion.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorCompletionInfo let-completion>
    <strong>{{ completion.label }}</strong> {{ completion.detail }}
  </ng-template>
</ngx-code-mirror-editor>
```

- It appears for **every** completion. CodeMirror's own box only shows up for completions that have `info`.
- While the template exists, CodeMirror's own box is hidden.
- It sits in the same place and uses the same classes (`cm-tooltip cm-completionInfo`), so themes style it like the original.
- For screen readers, the selected row is described by the box.

<Example title="Completion info box" app="features" example="completion-info-box" />

## Row content

`ngxCodeMirrorCompletionOption` adds your content to each row, at the given `position`.

```html
<ng-template ngxCodeMirrorCompletionOption [position]="90" let-completion>
  @if (completion.boost) { <b>★</b> }
</ng-template>
```

| Input | Type | What it does |
| --- | --- | --- |
| `position` | `number`, required | Where your content goes among CodeMirror's own parts. The icon is at 20, the label at 50 and the detail at 80. |

You can use several of these templates, each at a different position.

<Example title="Completion row content" app="features" example="completion-row-content" />

## How it works

Each directive adds an `autocompletion({...})` that sets only its own option (`tooltipClass` or `addToOptions`), and that combines with your configuration. If you run into a conflict, see [Config merge conflict](/guide/configuration#config-merge-conflict).
