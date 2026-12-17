---
description: 'NgxCodeMirrorUnifiedDiffEditor, withUnifiedDiff and the accept, reject and chunk control directives.'
---

# `@obsidiancodes/ngx-codemirror/diff/unified`

See [Diff › Unified](/guide/diff#unified) in the guide. Requires `@codemirror/merge`.

## `NgxCodeMirrorUnifiedDiffEditor`

Selector: `ngx-code-mirror-unified-diff-editor`. Exported as `ngxCodeMirrorUnifiedDiff`.

| Input | Type | Default |
| --- | --- | --- |
| `original` | `string \| Text` | `''` |
| `doc` | `string \| Text` | `''` |
| `readonly` | `boolean` | `false` |
| `aria-label`, `aria-labelledby` | `string` | |

| Member | Type |
| --- | --- |
| `chunks` | `Signal<readonly Chunk[]>` |
| `editor` | `CodeMirrorEditor` |
| `getText()` | `string` |
| `getOriginal()` | `string` |
| `run(command)` | `boolean` |

## `withUnifiedDiff`

```ts
function withUnifiedDiff(config: CodeMirrorUnifiedDiffConfig): CodeMirrorFeature;

interface CodeMirrorUnifiedDiffConfig
  extends Omit<Parameters<typeof unifiedMergeView>[0], 'original' | 'mergeControls'> {
  readonly mergeControls?: boolean; // default true
}
```

## Directives

| Export | Selector | What |
| --- | --- | --- |
| `NgxCodeMirrorChunkControlsDirective` | `ng-template[ngxCodeMirrorChunkControls]` | Your own controls for each change. |
| `NgxCodeMirrorAcceptChunkDirective` | `button[ngxCodeMirrorAcceptChunk]` | Accepts the template's change, or the change at the cursor when used elsewhere. |
| `NgxCodeMirrorRejectChunkDirective` | `button[ngxCodeMirrorRejectChunk]` | Rejects a change, chosen the same way as accept. |
