---
description: 'NgxCodeMirrorField: inputs, value model, touch output and focus() of the signal forms control.'
---

# `@obsidiancodes/ngx-codemirror/forms`

See the [Forms](/guide/forms) guide. Requires `@angular/forms`.

## `NgxCodeMirrorField`

Selector: `ngx-code-mirror-field`. Implements `FormValueControl<string>`.

| Member | Type | Default |
| --- | --- | --- |
| `value` | `ModelSignal<string>` | `''` |
| `disabled` | `input<boolean>` | `false` |
| `readonly` | `input<boolean>` | `false` |
| `invalid` | `input<boolean>` | `false` |
| `required` | `input<boolean>` | `false` |
| `aria-label` | `input<string>` | |
| `aria-labelledby` | `input<string>` | |
| `touch` | `OutputEmitterRef<void>` | |
| `focus()` | `() => void` | |
