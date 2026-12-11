import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * The look of the unified diff's accept control: one instance per changed chunk. Put it inside the
 * editor element, with `ngxUnifiedDiffReject` (both, or neither: CodeMirror draws both or none).
 * Unless `mergeControls: false`. Without them: CodeMirror's plain buttons.
 *
 * Template only: the diff accepts the chunk on `mousedown` anywhere inside it (a click would first
 * move the editor's selection). No handler to bind: plain HTML works.
 *
 * Instances live while their chunk is on the page: created when CodeMirror draws it, destroyed when
 * it leaves (scrolled out, chunk resolved), created again if it comes back.
 *
 * Styling: `@codemirror/merge` styles every button in a deleted chunk (`.ͼ1 .cm-deletedChunk button`:
 * no border, white text), yours included: scope your rules above that. Dark theme: the editor has
 * `data-ngx-cm-theme="dark"`.
 *
 * @example
 * ```html
 * <ngx-codemirror-editor [content]="code" [ngxUnifiedDiff]="original">
 *   <ng-template ngxUnifiedDiffAccept><button type="button">Keep</button></ng-template>
 *   <ng-template ngxUnifiedDiffReject><button type="button">Undo</button></ng-template>
 * </ngx-codemirror-editor>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxUnifiedDiffAccept]',
})
export class NgxUnifiedDiffAccept {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}
