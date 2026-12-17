---
description: 'Your first ngx-codemirror editor: provide the configuration, place the component, read the text.'
---

# Getting started

## 1. Provide the configuration

In `app.config.ts`, call `provideCodeMirror()`. The extensions come straight from CodeMirror's packages, unchanged.

```ts
import { ApplicationConfig } from '@angular/core';
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands';
import { keymap, lineNumbers } from '@codemirror/view';
import { provideCodeMirror, withExtensions } from '@obsidiancodes/ngx-codemirror';

export const appConfig: ApplicationConfig = {
  providers: [
    provideCodeMirror(
      { tabSize: 2 },
      withExtensions([lineNumbers(), history(), keymap.of([...defaultKeymap, ...historyKeymap])]),
    ),
  ],
};
```

You can also skip this step. Without any configuration you get a plain CodeMirror editor with no extensions.

## 2. Place the editor

Add `NgxCodeMirrorEditor` to your component's imports and use it in the template:

```ts
import { Component, signal } from '@angular/core';
import { NgxCodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';

@Component({
  selector: 'app-source',
  imports: [NgxCodeMirrorEditor],
  template: `
    <ngx-code-mirror-editor [doc]="source()" aria-label="Source" #editor="ngxCodeMirror" />
    <button (click)="save(editor.getText())">Save</button>
  `,
})
export class SourceComponent {
  readonly source = signal('const answer = 42;\n');

  save(text: string) {
    // ...
  }
}
```

## 3. Read the text

The `[doc]` binding only goes one way. It opens a document in the editor, but typing doesn't write anything back to your signal. When you need the text, ask the editor for it:

- `getText()` returns the text as a string. It builds a new string every time you call it, so call it when you actually need the text (on save, for instance) rather than on every keystroke.
- `doc()` is a signal holding CodeMirror's `Text` object. No string gets built.
- `select(fn)` turns any state you derive from the editor into a signal.

If you need a string that stays in sync as the user types, say for a form, use [`<ngx-code-mirror-field>`](/guide/forms) instead.

<Example title="Basic editor" app="basics" example="basic-editor" />

## Next

- [Configuration](/guide/configuration) covers injector levels, tokens and themes.
- [Editor & handle](/guide/editor) covers everything you can do through `#editor`.
