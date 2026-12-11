import { ChangeDetectionStrategy, Component, ViewEncapsulation, effect, inject, input } from "@angular/core";
import type { Text } from "@codemirror/state";
import { NgxCodemirrorDirective } from "./ngx-codemirror.directive";

/**
 * CodeMirror editor that never turns its document into a string by itself: no per-keystroke cost,
 * whatever the document size. For IDE-like screens and large documents.
 * Behavior/look comes from `provideCodeMirrorConfig()` + feature providers.
 *
 * The editor is its host directive {@link NgxCodemirrorDirective} (`exportAs: 'ngxCodemirror'`):
 * `view`, `doc`, `run()`, `getText()`... This component adds `[content]`.
 *
 * Content in: `[content]` (one-way). Content out: read `doc` when you need it.
 * For `[(value)]` or forms, use `<ngx-codemirror-field>` from `/field`.
 *
 * Usage:
 *   <ngx-codemirror-editor [content]="file" #editor="ngxCodemirror" />
 *   save() { api.save(this.editor().getText()); }   // one toString(), on save
 *   <ngx-codemirror-editor class="h-64" />                  (host class)
 */
@Component({
  selector: "ngx-codemirror-editor",
  hostDirectives: [{ directive: NgxCodemirrorDirective, inputs: ["disabled", "readonly", "class"] }],
  template: "",
  // CodeMirror builds its DOM outside Angular, so emulated styles can't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-codemirror-editor {
      display: block;
    }
    ngx-codemirror-editor .cm-editor {
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodemirrorEditor {
  private readonly editor = inject(NgxCodemirrorDirective);

  /**
   * Sets the document when it changes: loading a file, switching tabs. One-way: user edits
   * don't flow back here. A string keeps the cursor where the text is unchanged; a `Text`
   * (another editor's `doc()`) builds no string.
   */
  readonly content = input<string | Text>();

  protected readonly writeDoc = effect(() => {
    const content = this.content();
    if (content !== undefined) this.editor.setDoc(content);
  });
}
