import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  input,
  untracked,
} from "@angular/core";
import type { Text } from "@codemirror/state";
import type { EditorView } from "@codemirror/view";
import { CodeMirrorEditorService } from "@obsidiancodes/ngx-codemirror";
import { ɵsetupEditor } from "./setup-editor";

/**
 * CodeMirror editor that never turns its document into a string by itself: no per-keystroke cost,
 * whatever the document size. For IDE-like screens and large documents.
 * Behaviour/look comes from `provideCodeMirrorConfig()` + feature providers.
 *
 * Content in: `[content]` (one-way). Content out: read {@link doc} when you need it.
 * For `[(value)]` or forms, use `<ngx-codemirror-field>` from `/field`.
 *
 * Usage:
 *   <ngx-codemirror [content]="file" #editor="ngxCodemirror" />
 *   save() { api.save(this.editor().getText()); }   // one toString(), on save
 *   <ngx-codemirror class="h-64" />                  (host class)
 */
@Component({
  selector: "ngx-codemirror",
  exportAs: "ngxCodemirror",
  template: "",
  // CodeMirror builds its DOM outside Angular, so emulated styles can't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-codemirror {
      display: block;
    }
    ngx-codemirror .cm-editor {
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CodeMirrorEditorService],
  host: { "[class]": "hostClass()" },
})
export class NgxCodemirror {
  /**
   * Sets the document when it changes: loading a file, switching tabs. One-way: user edits
   * don't flow back here. A string keeps the cursor where the text is unchanged; a `Text`
   * (another editor's `doc()`) builds no string.
   */
  readonly content = input<string | Text>();
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Classes for the host element. */
  readonly hostClass = input("", { alias: "class" });

  private readonly editor = ɵsetupEditor(this);

  /**
   * The document as CodeMirror's `Text`, O(1) per read. `undefined` before mount.
   * Cheap: `length`, `lines`, `line(n)`, `sliceString()`. Whole text: {@link getText}.
   */
  readonly doc = this.editor.doc;

  /** The whole text as a string: one `toString()`, O(n). Call it when you need it (save), not per keystroke. */
  getText(): string {
    return untracked(this.doc)?.toString() ?? "";
  }

  /**
   * Runs `fn` with the CodeMirror `EditorView`, for CodeMirror's own functions and commands:
   * `editor.runWithView((view) => acceptChunk(view))`. `undefined` before mount.
   * Don't keep the view, `destroy()` it or `setState()` it (checked in dev mode).
   */
  runWithView<R>(fn: (view: EditorView) => R): R | undefined {
    return this.editor.runWithView(fn);
  }

  protected readonly writeDoc = effect(() => {
    const content = this.content();
    if (content !== undefined) this.editor.setDoc(content);
  });
}
