---
description: 'NgxCodeMirrorLintMessageDirective and its template context.'
---

# `@obsidiancodes/ngx-codemirror/lint`

See the [Lint messages](/guide/lint) guide. Requires `@codemirror/lint`.

## `NgxCodeMirrorLintMessageDirective`

Selector: `ng-template[ngxCodeMirrorLintMessage]`.

```ts
interface CodeMirrorLintMessageContext {
  readonly $implicit: Diagnostic;
}
```
