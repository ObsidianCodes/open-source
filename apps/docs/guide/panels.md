---
description: 'Panels above or below the text, and the empty-editor placeholder.'
---

# Panels & placeholder

Panels and the placeholder are sockets: components you put inside the editor element, which CodeMirror then moves to the right place in its own DOM.

## Panel

`<ngx-code-mirror-panel>` appears below the text, or above it if you add `top`. It stays in view while the text scrolls.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ngx-code-mirror-panel>
    <ngx-code-mirror-panel-header>Problems</ngx-code-mirror-panel-header>
    <ngx-code-mirror-panel-content>{{ count() }} found</ngx-code-mirror-panel-content>
    <ngx-code-mirror-panel-footer>Updated just now</ngx-code-mirror-panel-footer>
  </ngx-code-mirror-panel>
</ngx-code-mirror-editor>
```

The parts are laid out in this order:

| Part | Position |
| --- | --- |
| `<ngx-code-mirror-panel-header>` | First |
| `<ngx-code-mirror-panel-content>` | In the middle |
| Anything else | After the content |
| `<ngx-code-mirror-panel-footer>` | Last |

Every part is optional, and plain content without any of them works fine.

| Input | Type | What it does |
| --- | --- | --- |
| `top` | `boolean` | Places the panel above the text. |

### Opening and closing

A panel is shown for as long as it exists, so you open and close it with `@if`:

```html
<ngx-code-mirror-editor [doc]="source()">
  @if (showStatus()) {
    <ngx-code-mirror-panel top>Line {{ line() }}</ngx-code-mirror-panel>
  }
</ngx-code-mirror-editor>
```

You can have several panels at once. CodeMirror decides the order they appear in.

<Example title="Status panel" app="basics" example="status-panel" />

## Placeholder

`<ngx-code-mirror-placeholder>` is shown while the editor is empty.

```html
<ngx-code-mirror-editor>
  <ngx-code-mirror-placeholder>Type a query…</ngx-code-mirror-placeholder>
</ngx-code-mirror-editor>
```

Screen readers also get its text, as `aria-placeholder`.

<Example title="Placeholder" app="basics" example="placeholder" />
