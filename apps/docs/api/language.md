---
description: 'NgxCodeMirrorFoldPlaceholderDirective and NgxCodeMirrorUnfoldDirective.'
---

# `@obsidiancodes/ngx-codemirror/language`

See the [Folding](/guide/folding) guide. Requires `@codemirror/language`.

## `NgxCodeMirrorFoldPlaceholderDirective`

Selector: `ng-template[ngxCodeMirrorFoldPlaceholder]`.

```ts
interface CodeMirrorFoldPlaceholderContext {
  readonly $implicit: number; // lines hidden
}
```

## `NgxCodeMirrorUnfoldDirective`

Selector: `button[ngxCodeMirrorUnfold]`. Use it inside the placeholder template. Clicking it unfolds that placeholder's range.
