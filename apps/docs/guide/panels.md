---
description: 'Panels above or below the text, and the empty-editor placeholder.'
---

# Panels & placeholder

Both are components you put inside the editor element.

## Panel

`<ngx-code-mirror-panel>` sits below the text, or above it with `top`. It stays in view while the text scrolls.

```html
<ngx-code-mirror-editor [doc]="source()">
  <ngx-code-mirror-panel>
    <ngx-code-mirror-panel-header>Problems</ngx-code-mirror-panel-header>
    <ngx-code-mirror-panel-content>{{ count() }} found</ngx-code-mirror-panel-content>
    <ngx-code-mirror-panel-footer>Updated just now</ngx-code-mirror-panel-footer>
  </ngx-code-mirror-panel>
</ngx-code-mirror-editor>
```

The header, content and footer elements are optional. They always appear in that order, with any other content just before the footer.

### Opening and closing

A panel is open for as long as it exists, so use `@if`:

```html
<ngx-code-mirror-editor [doc]="source()">
  @if (showStatus()) {
    <ngx-code-mirror-panel top>Line {{ line() }}</ngx-code-mirror-panel>
  }
</ngx-code-mirror-editor>
```

An editor can have several panels. CodeMirror decides their order.

<Example title="Status panel" app="basics" example="status-panel" />

## Placeholder

`<ngx-code-mirror-placeholder>` shows while the editor is empty. Screen readers get its text as `aria-placeholder`.

```html
<ngx-code-mirror-editor>
  <ngx-code-mirror-placeholder>Type a query…</ngx-code-mirror-placeholder>
</ngx-code-mirror-editor>
```

<Example title="Placeholder" app="basics" example="placeholder" />
