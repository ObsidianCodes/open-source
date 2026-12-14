# API: `/forms`, `/diff/unified`, `/diff/split`

Status: built, all three. `✔` = tested in browser or read in source. Builds on `root-api.md`.

Shared: same providers, theme, handle, sockets as root. Options = config, fixed at creation. Text = owned by editor.

## 1. `/forms`

```html
<ngx-code-mirror-field [formField]="form.query" aria-label="Query" />
```

Only piece with a live string. Simple use case: small text in a signal form.

| Member | Type | Who sets it |
|---|---|---|
| `value` | `model<string>` | form, or `[(value)]` without form |
| `disabled` | input | form |
| `readonly` | input | form |
| `invalid`, `required` | input | form → `aria-invalid`, `aria-required` |
| `aria-label`, `aria-labelledby` | input | you. `<label for>` can't target CodeMirror |
| `touch` | output, on blur | form listens |
| `focus()` | method | form calls it |

Implements Angular's `FormValueControl<string>`.

- No `updateOn`: signal forms have it. `debounce(path.query, 300)`, `debounce(path.query, 'blur')` ✔ exists in Angular 22.
- `disabled`: not editable, not focusable, editing commands off.
- Editor → form: each edit. Form's own echo ignored.
- Form → editor (load, reset): new text, undo cleared, cursor + focus kept ✔ Undo can't bring back a previous record's text.
- First `value` is in first state.

## 2. Diffs: shared

Two components, same inputs. Swap with `@if`.

```html
<ngx-code-mirror-unified-diff-editor [original]="before()" [doc]="after()" />
<ngx-code-mirror-split-diff-editor   [original]="before()" [doc]="after()" />
```

| Input | Type | Change → |
|---|---|---|
| `original` | `string \| Text` | new base to compare with. Your edits in `doc` kept ✔ |
| `doc` | `string \| Text` | new document: undo cleared, `original` reloaded too |
| `readonly` | `boolean` | changed side |

Options, native types, no copies:

```ts
provideCodeMirror({},
  withExtensions([history(), LINT]),
  withUnifiedDiff({ collapseUnchanged: { margin: 2 }, allowInlineDiffs: true }),
  withSplitDiff({ collapseUnchanged: {}, revertControls: 'a-to-b' }),
)
```

- Types: derived from `@codemirror/merge`, minus what we own (`original`, `a`, `b`, `parent`, render functions → sockets).
- `withUnifiedDiff` lives in `/diff/unified`, `withSplitDiff` in `/diff/split`. Root stays free of `merge`.
- Nearest level wins whole.
- No options input. Neighbour differs: providers through a directive, as in root.

Reading:

```ts
readonly chunks: Signal<readonly Chunk[]>;   // chunks().length = changes left
getText(): string;                           // changed text
getOriginal(): string;                       // base, accepted changes included
```

## 3. `/diff/unified`

Today: directive on editor. New: own component, so both diffs look alike.

- `#diff="ngxCodeMirrorUnifiedDiff"`: the three above + `run()`. Full handle: `diff.editor`.
- `run(goToNextChunk)`, `run(acceptChunk)`: native commands.

```html
<ng-template ngxCodeMirrorChunkControls>
  <button ngxCodeMirrorAcceptChunk>Keep</button>
  <button ngxCodeMirrorRejectChunk>Undo</button>
</ng-template>
```

- Accept: changes `original`. Reject: changes `doc`.
- `mergeControls: false`: no buttons, also with template.
- Collapse works on load, because text is in first state ✔

## 4. `/diff/split`

Two editors, so two handles:

```ts
readonly originalEditor: CodeMirrorEditor;
readonly docEditor: CodeMirrorEditor;
readonly merge: Signal<MergeView | null>;    // raw API, advanced
```

| Extra input | Default | |
|---|---|---|
| `originalReadonly` | `true` | CodeMirror's default: editable. A base you can type in surprises. Revert `b-to-a` still writes there ✔ |

Config applies to both sides. One side only: wrap.

```html
<ngx-code-mirror-split-diff-editor [original]="before()" [doc]="after()">
  <ngx-code-mirror-split-original><ngx-code-mirror-panel>Before</ngx-code-mirror-panel></ngx-code-mirror-split-original>
  <ngx-code-mirror-split-doc><ngx-code-mirror-panel>After</ngx-code-mirror-panel></ngx-code-mirror-split-doc>

  <ng-template ngxCodeMirrorRevertControl let-direction>
    <button>{{ direction === 'a-to-b' ? '→' : '←' }}</button>
  </ng-template>
</ngx-code-mirror-split-diff-editor>
```

- Wrapper provides its side as `CODE_MIRROR_EDITOR`. Sockets + feature directives inside work unchanged.
- `doc` changes: `MergeView` made again ✔ `setState()` on a side would drop CodeMirror's internal diff state. Handles stay same objects, `merge()` has new value.
- `docEditor.open()`: new `MergeView` too. `originalEditor.open()`: same as `setDoc()`, that side has no undo to clear.
- Sockets straight inside, without a side: Angular's "no provider" error. `ngx-code-mirror-split-doc` / `ngx-code-mirror-split-original` say which.
- Host needs a height: one scroll for both sides.

## Effect on root

- Text fields need a name for screen readers: `aria-label`, `aria-labelledby` inputs on every editor, set on the editable element.
- `open()` reuses the same extension objects: CodeMirror runs their init again on a new state, so unified recomputes.

## Decided

1. Unified = own component.
2. `originalReadonly` default `true`.
3. Side names: `original`, `doc`.

## Must be in the docs (when written)

- `[readonly]` stops typing only. Accept, reject, revert still change the text (CodeMirror's behavior). View-only diff: unified `withUnifiedDiff({ mergeControls: false })`, no `ngxCodeMirrorAcceptChunk` / `ngxCodeMirrorRejectChunk` buttons; split without `revertControls` and without `ngxCodeMirrorRevertControl`.
- `@if` around `ngxCodeMirrorChunkControls`: switching it while the diff is open rebuilds the diff, expanded lines collapse again.
- Split, top panel on the doc side only, very first line changed: that line's arrow sits too high by the panel's height. Give both sides a top panel.

## Today → here

| Today | Here |
|---|---|
| `updateOn` | Angular's `debounce()` |
| `[value]` on split | `[doc]` |
| `[options]`, `ngxUnifiedDiffOptions` | `withSplitDiff()`, `withUnifiedDiff()` |
| `ngxUnifiedDiffEnabled` | `@if` |
| `*ngxUnifiedDiffAccept`, `*ngxUnifiedDiffReject` | `ngxCodeMirrorChunkControls` |
| `*ngxSplitDiffRevert` | `ngxCodeMirrorRevertControl` |
| `docA()`, `getText(side)`, `run(cmd, side)` | `originalEditor.…`, `docEditor.…` |
