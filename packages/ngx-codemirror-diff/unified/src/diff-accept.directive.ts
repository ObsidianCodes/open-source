import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * The unified diff's accept button: `<button *ngxUnifiedDiffAccept>`, one instance per changed chunk
 * (structural: Angular stamps it per chunk). Put it inside the editor element, with
 * `*ngxUnifiedDiffReject` (both, or neither: CodeMirror draws both or none). Unless
 * `mergeControls: false`. Without them: CodeMirror's plain buttons.
 *
 * On a `<button>`, the template's one root: that element goes into the chunk as is. The diff accepts
 * on its `mousedown`, like CodeMirror's own buttons (a click would first move the editor's selection).
 * No handler to bind.
 *
 * Instances live while their chunk is on the page: created when CodeMirror draws it, destroyed when
 * it leaves (scrolled out, chunk resolved), created again if it comes back.
 *
 * Styling: `@codemirror/merge` styles every button in a deleted chunk (`.ͼ1 .cm-deletedChunk button`:
 * no border, white text), yours included: scope your rules above that, e.g.
 * `.cm-editor .cm-chunkButtons > button.my-accept`. Dark theme: the editor has
 * `data-ngx-cm-theme="dark"`.
 *
 * @example
 * ```html
 * <ngx-codemirror-editor [content]="code" [ngxUnifiedDiff]="original">
 *   <button type="button" *ngxUnifiedDiffAccept>Keep</button>
 *   <button type="button" *ngxUnifiedDiffReject>Undo</button>
 * </ngx-codemirror-editor>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxUnifiedDiffAccept]',
})
export class NgxUnifiedDiffAccept {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}
