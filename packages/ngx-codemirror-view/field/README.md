# @obsidiancodes/ngx-codemirror-view/field

`<ngx-codemirror-field>`: CodeMirror editor with string `value`. Two-way `[(value)]`, signal forms `[formField]`.

- `updateOn`: `'change'` (default) | `'blur'` | ms debounce (`updateOn="300"`). Each emit = one `toString()` of doc.
- Pending edits emit on blur, `flush()`, destroy. Outside `value` wins over pending edits.
- Large docs / no forms: use `<ngx-codemirror-editor>` from main entry. No string per keystroke; read `doc()` when needed.
