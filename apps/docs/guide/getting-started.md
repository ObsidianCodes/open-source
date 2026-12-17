---
description: 'Your first ngx-codemirror editor: provide the configuration, place the component, read the text.'
---

# Getting started

## 1. Provide the configuration

Call `provideCodeMirror()` in `app.config.ts`:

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

This step is optional. Without it, you get a plain editor with no extensions.

## 2. Place the editor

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

`[doc]` is one-way: it opens a document, and typing doesn't change your signal. Ask the editor for the text instead:

- `getText()` returns a string. It builds a new one on each call, so use it on save, not on every keystroke.
- `doc()` is a signal with CodeMirror's `Text` object. It doesn't build a string.
- `select(fn)` turns any other editor state into a signal.

For a string that updates as the user types, use [`<ngx-code-mirror-field>`](/guide/forms).

<Example title="Basic editor" app="basics" example="basic-editor" />

## Next

- [Configuration](/guide/configuration): levels, tokens and themes.
- [Editor & handle](/guide/editor): everything `#editor` can do.
