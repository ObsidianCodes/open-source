# @obsidiancodes/ngx-codemirror-diff/split

`<ngx-codemirror-split-diff-editor>`: two editors side by side (`MergeView` from `@codemirror/merge`), unchanged lines aligned.

- `[(original)]` (side a), `[(value)]` (side b): two-way, emit per change.
- `options`: `MergeConfig` over `withDiffConfig()` values (shared + split-only `orientation`, `revertControls`). Changed later: `MergeView.reconfigure()`, editors stay.
- `originalReadonly`, `readonly`: per side.
- Each side own editor object (`createCodeMirrorEditor()`): features, config, theme as `<ngx-codemirror-editor>`. Diff keys from `useCustomDiffKeyMap()` in both.
- `chunks()` signal. `run(command, side = 'b')` for CodeMirror commands. `merge` signal: the owned `MergeView` (advanced, don't destroy/`setState`).
- `CODEMIRROR_SPLIT_DIFF`: the component itself (`merge`), for directives on the element.
- Host needs height: one scroll for both editors.
