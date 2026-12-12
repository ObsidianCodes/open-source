# @obsidiancodes/ngx-codemirror-diff/split

`<ngx-codemirror-split-diff-editor>`: two editors side by side (`MergeView` from `@codemirror/merge`), unchanged lines aligned.

- Editor, not form field: no string built by itself.
- `[original]` (side a), `[value]` (side b): one-way `string | Text`, loaded on change. Out: `docA()`/`docB()` (`Text`), `getText(side)` on save.
- Reload (reset, same text as input): `setDoc(doc, side = 'b')`.
- Revert arrows: `revertControls` on. Custom: `<button *ngxSplitDiffRevert="let direction">` inside (one button root, goes in as is); CodeMirror positions it, reverts on its `mousedown`. Lives while chunk in view.
- `options`: `MergeConfig` over `withDiffConfig()` values (shared + split-only `orientation`, `revertControls`). Changed later: `MergeView.reconfigure()`, editors stay.
- `originalReadonly`, `readonly`: per side.
- Both editors get nearest config, features, theme (live), as `<ngx-codemirror-editor>`. Diff keys from `useCustomDiffKeyMap()` in both.
- `chunks()` signal. `run(command, side = 'b')` for CodeMirror commands. `merge` signal: the owned `MergeView` (advanced, don't destroy/`setState`).
- Each side is an editor (`CodeMirrorEditor`): `split.a` / `split.b`. Per-side features: `<ngx-codemirror-split-original>` / `<ngx-codemirror-split-value>` inside provide that side as `CODEMIRROR_EDITOR`; feature directives on them target it alone (e.g. `<ngx-codemirror-split-value appLineNumbers />`). Render nothing. Both sides: config (`provideCodeMirrorConfig`).
- `CODEMIRROR_SPLIT_DIFF`: the component itself (`merge`), for directives on the element.
- Host needs height: one scroll for both editors.
