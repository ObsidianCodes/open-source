---
description: 'NgxCodeMirrorSearchPanel and the input, checkbox and button directives for its parts.'
---

# `@obsidiancodes/ngx-codemirror/search`

See the [Search panel](/guide/search) guide. Requires `@codemirror/search`.

## `NgxCodeMirrorSearchPanel`

Selector: `ngx-code-mirror-search-panel`.

| Input | Type | Default |
| --- | --- | --- |
| `top` | `boolean` | `false` |

| Member | Type |
| --- | --- |
| `query` | `Signal<SearchQuery \| undefined>` |
| `setQuery(patch)` | Updates the given fields of the query and leaves the rest alone. |
| `run(command)` | `boolean` |
| `handleKey(event)` | `boolean`. Returns `true` if one of the `search-panel` key bindings handled the event. |

## Parts

| Export | Selector |
| --- | --- |
| `NgxCodeMirrorSearchInputDirective` | `input[ngxCodeMirrorSearchInput]` |
| `NgxCodeMirrorReplaceInputDirective` | `input[ngxCodeMirrorReplaceInput]` |
| `NgxCodeMirrorSearchCaseSensitiveDirective` | `input[ngxCodeMirrorSearchCaseSensitive]` |
| `NgxCodeMirrorSearchRegexpDirective` | `input[ngxCodeMirrorSearchRegexp]` |
| `NgxCodeMirrorSearchWholeWordDirective` | `input[ngxCodeMirrorSearchWholeWord]` |
| `NgxCodeMirrorSearchNextDirective` | `button[ngxCodeMirrorSearchNext]` |
| `NgxCodeMirrorSearchPreviousDirective` | `button[ngxCodeMirrorSearchPrevious]` |
| `NgxCodeMirrorReplaceNextDirective` | `button[ngxCodeMirrorReplaceNext]` |
| `NgxCodeMirrorReplaceAllDirective` | `button[ngxCodeMirrorReplaceAll]` |
| `NgxCodeMirrorSelectAllMatchesDirective` | `button[ngxCodeMirrorSelectAllMatches]` |
| `NgxCodeMirrorSearchCloseDirective` | `button[ngxCodeMirrorSearchClose]` |
