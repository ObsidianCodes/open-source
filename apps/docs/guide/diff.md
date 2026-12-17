---
description: 'Unified and split diff editors, chunk controls and revert controls.'
---

# Diff

Both diff editors require `@codemirror/merge`.

| Entry point | Component | What it shows |
| --- | --- | --- |
| `…/diff/unified` | `<ngx-code-mirror-unified-diff-editor>` | One editor, with changes marked inline |
| `…/diff/split` | `<ngx-code-mirror-split-diff-editor>` | Two editors, side by side |

Inputs are one-way. Read the texts back with `getText()` and `getOriginal()`.

## Unified

```html
<ngx-code-mirror-unified-diff-editor
  [original]="before()"
  [doc]="after()"
  aria-label="Changes"
  #diff="ngxCodeMirrorUnifiedDiff"
/>
{{ diff.chunks().length }} changes left
```

| Input | Type | What it does |
| --- | --- | --- |
| `original` | `string \| Text` | The text to compare against. Changing it keeps any edits made in the editor. |
| `doc` | `string \| Text` | The changed document to open. Changing it opens a new document, which resets history and any accepted changes. |
| `readonly`, `aria-label`, `aria-labelledby` | | Same as on the [editor](/guide/editor). |

| Member | What it does |
| --- | --- |
| `chunks: Signal<readonly Chunk[]>` | The changes still pending. `fromA`/`toA` are positions in the original, `fromB`/`toB` positions in the text. |
| `getText()` | Returns the changed text. |
| `getOriginal()` | Returns the original, including any changes that have been accepted. |
| `run(command)` | Runs a command, such as `run(goToNextChunk)` or `run(undo)`. |
| `editor` | The full [editor handle](/guide/editor#the-handle-codemirroreditor). |

Accepting a change copies it into the original. Rejecting it restores the original text.

### Options: `withUnifiedDiff`

Takes the options of CodeMirror's `unifiedMergeView()`, except `original`, which is an input. They're read once, when the diff is created.

```ts
provideCodeMirror({}, withUnifiedDiff({ collapseUnchanged: { margin: 2 }, highlightChanges: false }))
```

`mergeControls: false` removes the accept and reject buttons, including your own from the next section.

### Your own chunk controls

`ngxCodeMirrorChunkControls` replaces CodeMirror's accept and reject buttons on each change.

```html
<ngx-code-mirror-unified-diff-editor [original]="before()" [doc]="after()">
  <ng-template ngxCodeMirrorChunkControls>
    <button ngxCodeMirrorAcceptChunk>Keep</button>
    <button ngxCodeMirrorRejectChunk>Undo</button>
  </ng-template>
</ngx-code-mirror-unified-diff-editor>
```

Inside the template, the buttons act on that change. Elsewhere in the editor, such as in a panel, they act on the change at the cursor:

```html
<ngx-code-mirror-panel top>
  <button ngxCodeMirrorAcceptChunk>Accept at cursor</button>
</ngx-code-mirror-panel>
```

::: tip Styling
CodeMirror styles buttons here (white text, no border). To override that, start your selectors with `.cm-editor .cm-chunkButtons`.
:::

<Example title="Unified diff with own chunk controls" app="features" example="unified-diff-chunk-controls" />

## Split

```html
<ngx-code-mirror-split-diff-editor
  [original]="before()"
  [doc]="after()"
  original-aria-label="Before"
  aria-label="After"
  #diff="ngxCodeMirrorSplitDiff"
/>
{{ diff.chunks().length }} changes
```

The two sides scroll together, so give the element a height:

```css
ngx-code-mirror-split-diff-editor { height: 400px; }
```

| Input | Type | What it does |
| --- | --- | --- |
| `original` | `string \| Text` | The left side. Changing it keeps any edits made to `doc`. |
| `doc` | `string \| Text` | The right side, opened for editing. Changing it runs the comparison again and resets history and any reverted changes. |
| `readonly` | `boolean` | Makes the `doc` side read-only. |
| `originalReadonly` | `boolean` | Makes the original side read-only. Defaults to `true`. Reverting in the `'b-to-a'` direction still writes to it. |
| `aria-label` | `string` | The accessible name of the `doc` side. |
| `original-aria-label` | `string` | The accessible name of the original side. |

| Member | What it does |
| --- | --- |
| `chunks` | The changes, with the same positions as in the unified view. |
| `getText()`, `getOriginal()` | Return the two texts. |
| `run(command)` | Runs a command on the `doc` side. |
| `originalEditor`, `docEditor` | An [editor handle](/guide/editor#the-handle-codemirroreditor) for each side. |
| `merge: Signal<MergeView \| null>` | The raw `MergeView`. `null` before it renders, and a new one whenever `doc` changes. Don't call `destroy()` on it. |

Both sides get the extensions from your configuration.

### Options: `withSplitDiff`

Takes the options of CodeMirror's `MergeView`, except `renderRevertControl`. They're read once, when the diff is created.

```ts
provideCodeMirror({}, withSplitDiff({ collapseUnchanged: {}, revertControls: 'a-to-b' }))
```

### Content for one side only

To add a panel or template to one side, wrap it:

```html
<ngx-code-mirror-split-diff-editor [original]="before()" [doc]="after()">
  <ngx-code-mirror-split-original>
    <ngx-code-mirror-panel top>Before</ngx-code-mirror-panel>
  </ngx-code-mirror-split-original>
  <ngx-code-mirror-split-doc>
    <ngx-code-mirror-panel top>After</ngx-code-mirror-panel>
  </ngx-code-mirror-split-doc>
</ngx-code-mirror-split-diff-editor>
```

### Your own revert control

`ngxCodeMirrorRevertControl` renders a control for each change, between the two editors. Pressing it reverts that change.

```html
<ng-template ngxCodeMirrorRevertControl let-direction>
  <button aria-label="Revert this change">{{ direction === 'a-to-b' ? '→' : '←' }}</button>
</ng-template>
```

`let-direction` is the `revertControls` option. The default, `'a-to-b'`, brings back the original's text. `'b-to-a'` copies the change into the original.

<Example title="Split diff with revert controls" app="features" example="split-diff-revert-controls" />
