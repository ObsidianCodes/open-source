---
description: 'NgxCodeMirrorCompletionInfoDirective and NgxCodeMirrorCompletionOptionDirective, with their template context.'
---

# `@obsidiancodes/ngx-codemirror/autocomplete`

See the [Autocomplete](/guide/autocomplete) guide. Requires `@codemirror/autocomplete`.

## `NgxCodeMirrorCompletionInfoDirective`

Selector: `ng-template[ngxCodeMirrorCompletionInfo]`. Renders the box next to the selected completion.

## `NgxCodeMirrorCompletionOptionDirective`

Selector: `ng-template[ngxCodeMirrorCompletionOption]`. Adds content to each completion row.

| Input | Type |
| --- | --- |
| `position` | `number`, required. CodeMirror's icon is at 20, the label at 50 and the detail at 80. |

## `CodeMirrorCompletionContext`

```ts
interface CodeMirrorCompletionContext {
  readonly $implicit: Completion;
}
```
