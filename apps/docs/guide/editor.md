---
description: 'The editor component, its inputs, and the CodeMirrorEditor handle.'
---

# Editor & handle

## `<ngx-code-mirror-editor>`

```html
<ngx-code-mirror-editor [doc]="source()" readonly aria-label="Source" #editor="ngxCodeMirror" />
```

| Input | Type | What it does |
| --- | --- | --- |
| `doc` | `string \| Text` | The document to open. New text opens a new document and resets undo history. The same text does nothing. |
| `readonly` | `boolean` | Stops the user from editing. Focus, selection and copying still work. |
| `aria-label` | `string` | The accessible name, set on CodeMirror's editable element. |
| `aria-labelledby` | `string` | The id of the element that names the editor. |

### Size

The editor grows with its text. Give it a height to make it scroll:

```css
ngx-code-mirror-editor { height: 300px; }
```

### Content

The library's own components and directives go inside the editor element: [panels and the placeholder](/guide/panels), the [hover tooltip](/guide/hover), and the templates from the other entry points. Your own components work too, as long as one of these is inside. Any other element isn't shown.

## The handle: `CodeMirrorEditor`

| Where you are | How to get it |
| --- | --- |
| A template | `#editor="ngxCodeMirror"` |
| A component class | `viewChild(CODE_MIRROR_EDITOR)` |
| A component or directive on or inside the editor | `inject(CODE_MIRROR_EDITOR)` |

### Reading

| Member | What it does |
| --- | --- |
| `getText(): string` | Returns the text. Builds a new string on each call. |
| `doc: Signal<Text \| undefined>` | The document as CodeMirror's `Text`. Doesn't build a string. |
| `select(fn, { equal? })` | Turns editor state into a signal. `fn` runs on every state change, so keep it cheap. |
| `view: Signal<EditorView \| null>` | The raw `EditorView`, for anything the handle doesn't cover. Don't call `destroy()` or `setState()` on it. |

Before the editor renders, `doc` and `select()` signals are `undefined` and `view` is `null`.

Each call to `select()` creates a new signal, so call it once and keep the result in a field. This undo button is disabled when there's nothing to undo:

```ts
import { undo, undoDepth } from '@codemirror/commands';

@Component({
  selector: 'app-undo-button',
  template: `<button [disabled]="!canUndo()" (click)="editor.run(undo)">Undo</button>`,
})
export class UndoButton {
  protected readonly editor = inject(CODE_MIRROR_EDITOR);
  protected readonly canUndo = this.editor.select((state) => undoDepth(state) > 0);
  protected readonly undo = undo;
}
```

Use it in a panel:

```html
<ngx-code-mirror-editor [doc]="source()">
  <ngx-code-mirror-panel top><app-undo-button /></ngx-code-mirror-panel>
</ngx-code-mirror-editor>
```

### Writing

| Member | What it does |
| --- | --- |
| `open(doc)` | Opens another document. Undo history, cursor and folds start over. |
| `setDoc(doc)` | Updates the text of the same document. Cursor, folds and undo history stay. The update itself can't be undone. |
| `run(command)` | Runs a CodeMirror command and returns its result. |
| `dispatch(spec \| (state) => spec)` | Dispatches a transaction. |

Before the editor renders, `run()` returns `false` and `dispatch()` does nothing.

Use `open` (or `[doc]`) when the user picks another file. Use `setDoc` when the same file changed outside the editor, for example after formatting or a newer version from the server.

```html
<button (click)="editor.run(undo)">Undo</button>
<button (click)="editor.setDoc(format(editor.getText()))">Format</button>
```

### Your own directives

`extension(ext | () => ext)` adds an extension to one editor, ahead of the configured ones. Call it in an injection context. The extension is removed when the caller is destroyed.

If you pass a function, the extension updates whenever a signal it reads changes. This directive toggles line wrapping:

```ts
@Directive({ selector: 'ngx-code-mirror-editor[appWrap]' })
export class WrapDirective {
  readonly appWrap = input(true, { transform: booleanAttribute });

  constructor() {
    inject(CODE_MIRROR_EDITOR).extension(() => (this.appWrap() ? EditorView.lineWrapping : []));
  }
}
```

```html
<ngx-code-mirror-editor [doc]="source()" [appWrap]="wrap()" />
```

<Example title="Editor handle: undo, format, wrap" app="basics" example="editor-handle" />
