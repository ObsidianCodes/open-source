---
description: 'NgxCodeMirrorSplitDiffEditor, withSplitDiff, the wrappers for each side and the revert control directive.'
---

# `@obsidiancodes/ngx-codemirror/diff/split`

See [Diff › Split](/guide/diff#split) in the guide. Requires `@codemirror/merge`.

## `NgxCodeMirrorSplitDiffEditor`

Selector: `ngx-code-mirror-split-diff-editor`. Exported as `ngxCodeMirrorSplitDiff`.

| Input | Type | Default |
| --- | --- | --- |
| `original` | `string \| Text` | `''` |
| `doc` | `string \| Text` | `''` |
| `readonly` | `boolean` | `false` |
| `originalReadonly` | `boolean` | `true` |
| `aria-label` | `string` | |
| `original-aria-label` | `string` | |

| Member | Type |
| --- | --- |
| `chunks` | `Signal<readonly Chunk[]>` |
| `originalEditor` | `CodeMirrorEditor` |
| `docEditor` | `CodeMirrorEditor` |
| `merge` | `Signal<MergeView \| null>` |
| `getText()` | `string` |
| `getOriginal()` | `string` |
| `run(command)` | `boolean` (on `doc` side) |

## `withSplitDiff`

```ts
function withSplitDiff(config: CodeMirrorSplitDiffConfig): CodeMirrorFeature;

type CodeMirrorSplitDiffConfig = Omit<MergeConfig, 'renderRevertControl'>;
```

## Directives

| Export | Selector | What |
| --- | --- | --- |
| `NgxCodeMirrorSplitOriginalDirective` | `ngx-code-mirror-split-original` | Content for the original side only. |
| `NgxCodeMirrorSplitDocDirective` | `ngx-code-mirror-split-doc` | Content for the `doc` side only. |
| `NgxCodeMirrorRevertControlDirective` | `ng-template[ngxCodeMirrorRevertControl]` | Your own revert control. Receives `let-direction`. |

```ts
type CodeMirrorRevertDirection = 'a-to-b' | 'b-to-a';
interface CodeMirrorRevertContext {
  readonly $implicit: CodeMirrorRevertDirection;
}
```
