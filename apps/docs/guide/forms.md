---
description: 'NgxCodeMirrorField: an editor that works as a signal forms control or with [(value)].'
---

# Forms

These components live in `@obsidiancodes/ngx-codemirror/forms`, which requires `@angular/forms`.

`<ngx-code-mirror-field>` is an editor that works as a form control. Its value is a plain string, kept up to date as the user types.

## Signal forms

Bind it with `[formField]`, like any other control:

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

The form takes care of `disabled`, `invalid` and `required`, and it tracks the touched state and focus the same way it does for native inputs.

## On its own

You don't need a form to use it. Two-way binding with `[(value)]` works just as well:

```html
<ngx-code-mirror-field [(value)]="query" aria-label="Query" />
```

<Example title="Signal forms field" app="features" example="signal-forms-field" />

## Inputs and outputs

| Member | Type | What it does |
| --- | --- | --- |
| `value` | `model<string>` | The text. Setting it from outside (when loading or resetting, for example) replaces the editor's content and resets history, but the cursor stays where it was. |
| `disabled` | `boolean` | Prevents editing and focus. |
| `readonly` | `boolean` | Prevents editing. Focus, selection and copying still work. |
| `invalid` | `boolean` | Announced to screen readers. |
| `required` | `boolean` | Announced to screen readers. |
| `aria-label`, `aria-labelledby` | `string` | The accessible name. |
| `touch` | `output<void>` | Emits when the user leaves the field. Moving focus into one of the editor's own panels doesn't count. |
| `focus()` | method | Moves the cursor into the editor. Signal forms call this too. |

## Things to know

- The field builds a new string on every edit. For large documents, use `<ngx-code-mirror-editor>` instead and call `getText()` when you need the text.
- If you'd like the form to update less often, use the form's `debounce()`.
- Give the field a name with `aria-label` or `aria-labelledby`. A `<label for>` can't reach CodeMirror's editable element.
- Sockets work inside the field as well: panels, hover tooltips, the search panel and so on.
- Reactive and template-driven forms (through `ControlValueAccessor`) aren't supported yet.
