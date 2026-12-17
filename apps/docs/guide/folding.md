---
description: 'Your own fold placeholder and unfold button.'
---

# Folding

`ngxCodeMirrorFoldPlaceholder` is a template for what replaces folded code. Import it from `@obsidiancodes/ngx-codemirror/language`, which requires `@codemirror/language`.

Folding itself comes from your configuration: a language package or `foldService` decides what can fold, and `foldGutter()` and `foldKeymap` add the controls.

```ts
provideCodeMirror({}, withExtensions([javascript(), foldGutter(), keymap.of(foldKeymap)]))
```

## Placeholder

`let-lines` is the number of hidden lines.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ng-template ngxCodeMirrorFoldPlaceholder let-lines>
    <button ngxCodeMirrorUnfold>{{ lines }} lines</button>
  </ng-template>
</ngx-code-mirror-editor>
```

Clicking a `<button ngxCodeMirrorUnfold>` unfolds that range.

<Example title="Fold placeholder" app="features" example="fold-placeholder" />

## Conflicts

The template sets `placeholderDOM` and `preparePlaceholder` on `codeFolding()`. If your configuration sets either one, you get a [config merge conflict](/guide/configuration#config-merge-conflict).
