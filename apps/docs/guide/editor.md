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
| `doc` | `string \| Text` | The document to open. A different value opens a new document and resets undo history. Setting the same text again does nothing. |
| `readonly` | `boolean` | Prevents editing. The user can still focus, select and copy. |
| `aria-label` | `string` | The accessible name for screen readers. It's applied to CodeMirror's editable element. |
| `aria-labelledby` | `string` | The id of the element that names the editor. Also applied to the editable element. |

The editor owns its text, so typing never writes back to `[doc]`.

### Size

The host element is `display: block`, and CodeMirror fills its height. If you want the editor to scroll, give the element a height:

```css
ngx-code-mirror-editor { height: 300px; }
```

### Content

Anything you put inside the editor element is a socket, and the library places it inside CodeMirror for you. That covers [panels and the placeholder](/guide/panels), the [hover tooltip](/guide/hover), and the templates from the other entry points.

## The handle: `CodeMirrorEditor`

Every editor exposes the same `CodeMirrorEditor` interface, and there are three ways to get hold of it:

| Where you are | How to get it |
| --- | --- |
| A template | `#editor="ngxCodeMirror"` |
| A component class | `viewChild(CODE_MIRROR_EDITOR)` |
| A directive on or inside the editor | `inject(CODE_MIRROR_EDITOR)` |

### Reading

| Member | What it does |
| --- | --- |
| `getText(): string` | Returns the text as a string. A new string is built on each call, so use it on save rather than on every keystroke. |
| `doc: Signal<Text \| undefined>` | The document as CodeMirror's `Text`, without building a string. `undefined` until the editor has rendered. |
| `select(fn, { equal? })` | Turns any piece of editor state into a signal. `fn` runs on every state change, so keep it cheap. `undefined` until the editor has rendered. |
| `view: Signal<EditorView \| null>` | For advanced use: the raw `EditorView`. It's `null` before the editor renders and after it's destroyed. Don't call `destroy()` or `setState()` on it. |

Each call to `select()` creates a new signal, so call it once and keep the result in a field.

Components placed inside the editor can inject the handle while they're being constructed. Here's an undo button that disables itself when there's nothing left to undo:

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

Drop it into a panel:

```html
<ngx-code-mirror-editor [doc]="source()">
  <ngx-code-mirror-panel top><app-undo-button /></ngx-code-mirror-panel>
</ngx-code-mirror-editor>
```

### Writing

| Member | What it does |
| --- | --- |
| `open(doc)` | Opens a different document. History, cursor position and folds all start fresh. |
| `setDoc(doc)` | Replaces the text but treats it as the same document, which is what you want after formatting or reloading. Only the differences are applied, so the cursor, folds and history are kept. The change itself can't be undone. |
| `run(command)` | Runs a CodeMirror command, as in `run(undo)`, and returns its result. Returns `false` if the editor hasn't rendered yet. |
| `dispatch(spec \| (state) => spec)` | Dispatches a transaction. Does nothing if the editor hasn't rendered yet. |

Choosing between `open` and `setDoc` comes down to whether it's still the same document:

| Situation | Use |
| --- | --- |
| The user picks a different file | `open` or `[doc]` |
| A formatter rewrote the current file | `setDoc` |
| The server sent a newer version of the current file | `setDoc` |

```html
<button (click)="editor.run(undo)">Undo</button>
<button (click)="editor.setDoc(format(editor.getText()))">Format</button>
```

### Extending it with your own directives

`extension(ext | () => ext)` adds an extension to this one editor, ahead of the configured ones.

- Call it in an injection context. The extension is removed when whatever called it is destroyed.
- If you pass a function, it's tracked: whenever a signal it reads changes, the new extension replaces the old one.

For example, here's a directive that toggles line wrapping:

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

Every socket in the library is built this way.

<Example title="Editor handle: undo, format, wrap" app="basics" example="editor-handle" />
