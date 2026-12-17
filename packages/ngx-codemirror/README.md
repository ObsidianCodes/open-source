# `@obsidiancodes/ngx-codemirror`

CodeMirror 6 for Angular. Configure editors through dependency injection, read their state as signals, and put Angular templates inside CodeMirror: panels, tooltips, lint messages, completion info, fold placeholders, search panels and diff controls.

It's an adapter, not an abstraction layer: you use CodeMirror's own extensions, exactly as their packages export them.

[Official docs](https://ngx-codemirror.obsidiancodes.com) · [Live demo](https://obsidiancodes.github.io/ngx-codemirror-examples/) · [Examples](https://github.com/ObsidianCodes/ngx-codemirror-examples)

## Install

```bash
npm install @obsidiancodes/ngx-codemirror @codemirror/state @codemirror/view @codemirror/commands
```

Requires Angular 22.2 or newer. Some entry points need one more CodeMirror package, listed below.

## Usage

Configure your editors in `app.config.ts`:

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

Then place one:

```ts
import { Component, signal } from '@angular/core';
import { NgxCodeMirrorEditor, NgxCodeMirrorPanel } from '@obsidiancodes/ngx-codemirror';

@Component({
  selector: 'app-source',
  imports: [NgxCodeMirrorEditor, NgxCodeMirrorPanel],
  template: `
    <ngx-code-mirror-editor [doc]="source()" aria-label="Source" #editor="ngxCodeMirror">
      <ngx-code-mirror-panel>{{ editor.doc()?.lines }} lines</ngx-code-mirror-panel>
    </ngx-code-mirror-editor>

    <button type="button" (click)="save(editor.getText())">Save</button>
  `,
})
export class SourceEditor {
  protected readonly source = signal('const answer = 42;\n');

  protected save(text: string): void {
    console.log(text);
  }
}
```

## Entry points

| Import | What it adds | Also needs |
| --- | --- | --- |
| `@obsidiancodes/ngx-codemirror` | The editor, configuration, themes, panels, placeholder and hover tooltip | |
| `…/forms` | An editor that works as a signal forms control | `@angular/forms` |
| `…/diff/unified`, `…/diff/split` | Diff editors, in one editor or side by side | `@codemirror/merge` |
| `…/search` | Your own search panel | `@codemirror/search` |
| `…/lint` | Your own lint messages | `@codemirror/lint` |
| `…/autocomplete` | Your own completion info box and row content | `@codemirror/autocomplete` |
| `…/language` | Your own fold placeholder | `@codemirror/language` |
| `…/i18n` | Translations for CodeMirror's built-in text | |

## Working with AI

Install the skill so your coding agent knows how the library works:

```bash
npx skills add obsidiancodes/skills --skill ngx-codemirror
```

Or point it to the [docs for agents](https://ngx-codemirror.obsidiancodes.com/llms.txt).

## Status

Not at 1.0 yet, so the API can change between versions. The [roadmap](https://ngx-codemirror.obsidiancodes.com/guide/roadmap) shows what's left.

Contributions are welcome: see [CONTRIBUTING.md](https://github.com/ObsidianCodes/open-source/blob/main/CONTRIBUTING.md).

## License

MIT
