---
description: 'Unified and split diff editors, chunk controls and revert controls.'
---

# Diff

There are two diff entry points, and both require `@codemirror/merge`.

| Entry point | Component | What it shows |
| --- | --- | --- |
| `…/diff/unified` | `<ngx-code-mirror-unified-diff-editor>` | One editor, with changes marked inline |
| `…/diff/split` | `<ngx-code-mirror-split-diff-editor>` | Two editors, side by side |

In both, the inputs are one-way. You read the texts back with `getText()` for the changed document and `getOriginal()` for the original.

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

Accepting a change copies it into the original. Rejecting it puts the text back the way the original has it.

### Options: `withUnifiedDiff`

Takes the same options as `unifiedMergeView()`, except `original`, which comes from the input. The options are fixed once a diff is created, and a level's options replace its parent's.

```ts
provideCodeMirror({}, withUnifiedDiff({ collapseUnchanged: { margin: 2 }, highlightChanges: false }))
```

`mergeControls` can be `true` (the default) for CodeMirror's buttons, or `false` for no buttons at all. To use buttons of your own, see the next section.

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

Where you put `ngxCodeMirrorAcceptChunk` and `ngxCodeMirrorRejectChunk` decides which change they act on:

- inside the template, they act on that template's change;
- anywhere else in the editor, such as a panel, they act on the change at the cursor.

```html
<ngx-code-mirror-panel top>
  <button ngxCodeMirrorAcceptChunk>Accept at cursor</button>
</ngx-code-mirror-panel>
```

::: tip Styling
CodeMirror applies its own styles to buttons in this spot (`.cm-deletedChunk button` gets white text and no border). To override them, start your selectors with `.cm-editor .cm-chunkButtons`.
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
| `merge: Signal<MergeView \| null>` | For advanced use: the raw `MergeView`. A new one is created whenever `doc` changes. Don't call `destroy()` on it. |

Both sides get the extensions from your configuration.

### Options: `withSplitDiff`

Takes `MergeView`'s options, except `renderRevertControl`. As with the unified view, they're fixed when the diff is created and replace the parent level's.

```ts
provideCodeMirror({}, withSplitDiff({ collapseUnchanged: {}, revertControls: 'a-to-b' }))
```

### Content for one side only

To put sockets on just one side, wrap them in the element for that side:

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

`ngxCodeMirrorRevertControl` renders a control between the two editors for each change, and pressing it reverts that change. `let-direction` is either `'a-to-b'` or `'b-to-a'`.

```html
<ng-template ngxCodeMirrorRevertControl let-direction>
  <button aria-label="Revert this change">{{ direction === 'a-to-b' ? '→' : '←' }}</button>
</ng-template>
```

The direction comes from `withSplitDiff({ revertControls })` and defaults to `'a-to-b'`, which brings back the original's text. The control works from the keyboard as well.

<Example title="Split diff with revert controls" app="features" example="split-diff-revert-controls" />
