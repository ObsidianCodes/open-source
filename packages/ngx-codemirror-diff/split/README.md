# @obsidiancodes/ngx-codemirror-diff/split

`<ngx-codemirror-split-diff-editor>`: two editors side by side (`MergeView` from `@codemirror/merge`), unchanged lines aligned.

- Editor, not form field: no string built by itself.
- `[original]` (side a), `[value]` (side b): one-way `string | Text`, loaded on change. Out: `docA()`/`docB()` (`Text`), `getText(side)` on save.
- `options`: `MergeConfig` over `withDiffConfig()` values (shared + split-only `orientation`, `revertControls`). Changed later: `MergeView.reconfigure()`, editors stay.
- `originalReadonly`, `readonly`: per side.
- Both editors get nearest config, features, theme (live), as `<ngx-codemirror-editor>`. Diff keys from `useCustomDiffKeyMap()` in both.
- `chunks()` signal. `run(command, side = 'b')` for CodeMirror commands. `merge` signal: the owned `MergeView` (advanced, don't destroy/`setState`).
- `CODEMIRROR_SPLIT_DIFF`: the component itself (`merge`), for directives on the element.
- Host needs height: one scroll for both editors.
