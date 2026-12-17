---
description: 'NgxCodeMirrorField: an editor that works as a signal forms control or with [(value)].'
---

# Forms

`<ngx-code-mirror-field>` is an editor whose value is a string that updates as the user types. Import it from `@obsidiancodes/ngx-codemirror/forms`, which requires `@angular/forms`.

## Signal forms

Bind it with `[formField]`:

```ts
import { Component, signal } from '@angular/core';
import { form, required, FormField } from '@angular/forms/signals';
import { NgxCodeMirrorField } from '@obsidiancodes/ngx-codemirror/forms';

@Component({
  imports: [FormField, NgxCodeMirrorField],
  template: `<ngx-code-mirror-field [formField]="form.query" aria-label="Query" />`,
})
export class QueryForm {
  readonly model = signal({ query: 'SELECT 1' });
  readonly form = form(this.model, (path) => required(path.query));
}
```

The form sets `disabled`, `readonly`, `invalid` and `required`, and tracks touched state and focus.

## On its own

Use `[(value)]` without a form:

```html
<ngx-code-mirror-field [(value)]="query" aria-label="Query" />
```

<Example title="Signal forms field" app="features" example="signal-forms-field" />

## Inputs and outputs

| Member | Type | What it does |
| --- | --- | --- |
| `value` | `model<string>` | The text. Setting it from outside replaces the content and resets undo history. The cursor stays. |
| `disabled` | `boolean` | Prevents editing and focus. |
| `readonly` | `boolean` | Prevents editing. Focus, selection and copying still work. |
| `invalid` | `boolean` | Announced to screen readers. |
| `required` | `boolean` | Announced to screen readers. |
| `aria-label`, `aria-labelledby` | `string` | The accessible name. |
| `touch` | `output<void>` | Emits when the user leaves the field. Moving to one of its panels doesn't count. |
| `focus()` | method | Focuses the editor. |

## Things to know

- It builds a new string on every edit. For large documents, use `<ngx-code-mirror-editor>` and `getText()`.
- To update the form less often, use the form's `debounce()`.
- Name it with `aria-label` or `aria-labelledby`. `<label for>` can't reach CodeMirror's editable element.
- Panels, tooltips and the other templates work inside it too.
- Reactive and template-driven forms aren't supported yet.
