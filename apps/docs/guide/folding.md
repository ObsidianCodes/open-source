---
description: 'Your own fold placeholder and unfold button.'
---

# Folding

This page uses `@obsidiancodes/ngx-codemirror/language`, which requires `@codemirror/language`.

What can be folded is up to your configuration: a language package or a `foldService` decides that. The fold gutter and keyboard shortcuts come from `foldGutter()` and `foldKeymap`.

```ts
provideCodeMirror({}, withExtensions([javascript(), foldGutter(), keymap.of(foldKeymap)]))
```

## Placeholder

`ngxCodeMirrorFoldPlaceholder` defines what appears in place of folded code, no matter how the code was folded (from the gutter, with the keyboard or by a command). `let-lines` gives you the number of hidden lines.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorFoldPlaceholder let-lines>
    <button ngxCodeMirrorUnfold>{{ lines }} lines</button>
  </ng-template>
</ngx-code-mirror-editor>
```

Put `ngxCodeMirrorUnfold` on a `<button>` inside the template, and clicking it unfolds that range.

The placeholder is rendered inline, as part of the line.

## How it works

The directive adds `codeFolding({ placeholderDOM, preparePlaceholder })`. That combines with any `codeFolding()` in your own configuration, unless yours sets those same two options.

<Example title="Fold placeholder" app="features" example="fold-placeholder" />
