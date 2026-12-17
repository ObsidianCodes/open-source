---
description: 'Build your own search panel from plain inputs and buttons.'
---

# Search panel

`<ngx-code-mirror-search-panel>` replaces CodeMirror's search panel with your own inputs and buttons, each with a directive. Import it from `@obsidiancodes/ngx-codemirror/search`, which requires `@codemirror/search`.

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

The panel doesn't add key bindings. Add `searchKeymap` to your configuration:

```ts
provideCodeMirror({}, withExtensions([keymap.of(searchKeymap)]))
```

For options such as `scrollToMatch` or `literal`, also add `search({...})`. Leave out `createPanel`, which the panel sets itself.

## Opening and closing

With `searchKeymap`, Mod-f opens the panel and Escape closes it. From code, use `editor.run(openSearchPanel)` and `editor.run(closeSearchPanel)`.

Opening it focuses the `ngxCodeMirrorSearchInput` field and selects its text. Closing it doesn't destroy the component, so its state is kept.

| Input | Type | What it does |
| --- | --- | --- |
| `top` | `boolean` | Places the panel above the text. Read when the panel opens. |

## Parts

Inputs stay in sync with the editor's query, even when it changes from code or a key binding.

| Directive | Goes on | What it does |
| --- | --- | --- |
| `ngxCodeMirrorSearchInput` | `input` | The text to search for. Enter goes to the next match, Shift-Enter to the previous one. |
| `ngxCodeMirrorReplaceInput` | `input` | The replacement text. Enter replaces the next match. |
| `ngxCodeMirrorSearchCaseSensitive` | `input` (checkbox) | Match case. |
| `ngxCodeMirrorSearchRegexp` | `input` (checkbox) | Treat the query as a regular expression. |
| `ngxCodeMirrorSearchWholeWord` | `input` (checkbox) | Match whole words only. |

The last three set `type="checkbox"` for you.

| Directive | What it does |
| --- | --- |
| `ngxCodeMirrorSearchNext` | Selects the next match after the cursor, wrapping around at the end. |
| `ngxCodeMirrorSearchPrevious` | Selects the previous match, also wrapping around. |
| `ngxCodeMirrorReplaceNext` | Replaces the selected match, or selects the next one if no match is selected. Does nothing in a read-only editor. |
| `ngxCodeMirrorReplaceAll` | Replaces every match. Does nothing in a read-only editor. |
| `ngxCodeMirrorSelectAllMatches` | Puts a cursor on every match. |
| `ngxCodeMirrorSearchClose` | Closes the panel and returns focus to the editor. |

Panel shortcuts such as Escape and Mod-g work from any element inside it.

<Example title="Own search panel with replace" app="features" example="own-search-panel" />
