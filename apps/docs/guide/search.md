---
description: 'Build your own search panel from plain inputs and buttons.'
---

# Search panel

This page uses `@obsidiancodes/ngx-codemirror/search`, which requires `@codemirror/search`.

`<ngx-code-mirror-search-panel>` replaces CodeMirror's search panel with one you build yourself. You use ordinary `<input>` and `<button>` elements and put a directive on each, so the markup and styling are entirely up to you.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ngx-code-mirror-search-panel top>
    <input ngxCodeMirrorSearchInput aria-label="Find" />
    <button ngxCodeMirrorSearchNext>Next</button>
    <button ngxCodeMirrorSearchPrevious>Previous</button>
    <label><input ngxCodeMirrorSearchCaseSensitive /> Aa</label>
    <button ngxCodeMirrorSearchClose aria-label="Close">×</button>
  </ngx-code-mirror-search-panel>
</ngx-code-mirror-editor>
```

## Key bindings

The panel adds `search()` with its own `createPanel`, but the key bindings are still up to you. Add `searchKeymap` to your configuration:

```ts
provideCodeMirror({}, withExtensions([keymap.of(searchKeymap)]))
```

For other `search()` options such as `scrollToMatch` or `literal`, add your own `search({...})` to your configuration. The two combine.

## Opening and closing

This works the same way as with CodeMirror's panel: `openSearchPanel` (Mod-f), `closeSearchPanel` (Escape), or a button with `ngxCodeMirrorSearchClose`. From code, call `editor.run(openSearchPanel)`.

If the panel is closed and then reopened, it's still the same component, so whatever it was showing is still there.

When the panel opens, the `ngxCodeMirrorSearchInput` field gets focus with its text selected.

| Input | Type | What it does |
| --- | --- | --- |
| `top` | `boolean` | Places the panel above the text. Read when the panel opens. |

## Parts

For text fields and checkboxes:

| Directive | Goes on | What it does |
| --- | --- | --- |
| `ngxCodeMirrorSearchInput` | `input` | The text to search for. Enter goes to the next match, Shift-Enter to the previous one. |
| `ngxCodeMirrorReplaceInput` | `input` | The replacement text. Enter replaces the next match. |
| `ngxCodeMirrorSearchCaseSensitive` | `input` (checkbox) | Match case. |
| `ngxCodeMirrorSearchRegexp` | `input` (checkbox) | Treat the query as a regular expression. |
| `ngxCodeMirrorSearchWholeWord` | `input` (checkbox) | Match whole words only. |

The checkbox directives set `type="checkbox"` for you.

For buttons:

| Directive | What it does |
| --- | --- |
| `ngxCodeMirrorSearchNext` | Selects the next match after the cursor, wrapping around at the end. |
| `ngxCodeMirrorSearchPrevious` | Selects the previous match, also wrapping around. |
| `ngxCodeMirrorReplaceNext` | Replaces the selected match, or selects the next one if no match is selected. Does nothing in a read-only editor. |
| `ngxCodeMirrorReplaceAll` | Replaces every match. Does nothing in a read-only editor. |
| `ngxCodeMirrorSelectAllMatches` | Puts a cursor on every match. |
| `ngxCodeMirrorSearchClose` | Closes the panel and returns focus to the editor. |

The inputs stay in sync with the editor's current query. If the query changes somewhere else, through a key binding or from code, the panel shows the change.

Shortcuts that belong to the panel, such as Escape and Mod-g, work from any element inside it.

<Example title="Own search panel with replace" app="features" example="own-search-panel" />
