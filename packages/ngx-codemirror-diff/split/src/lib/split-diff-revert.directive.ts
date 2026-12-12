import { Directive, TemplateRef, inject } from '@angular/core';
import type { MergeConfig } from '@codemirror/merge';

/** Which way a revert arrow copies: CodeMirror's `revertControls`. */
export type CodeMirrorRevertDirection = NonNullable<MergeConfig['revertControls']>;

/** What the revert template gets: `let-direction` (implicit). */
export interface CodeMirrorRevertContext {
  /** Which way this arrow copies the chunk: `'a-to-b'` or `'b-to-a'`. */
  readonly $implicit: CodeMirrorRevertDirection;
}

/**
 * The split diff's revert button: `<button *ngxSplitDiffRevert="let direction">`, one instance per
 * changed chunk, between the editors (structural: Angular stamps it per chunk). Needs `revertControls`
 * (config or `options`): it sets the direction. Without it: CodeMirror's own arrow.
 *
 * On a `<button>`, the template's one root: that element goes in as is. CodeMirror positions it and
 * reverts on its `mousedown`. No handler to bind.
 *
 * Instances live while their chunk is in view: created on render, destroyed when CodeMirror
 * removes them (scrolled out, chunks changed).
 *
 * @example
 * ```html
 * <ngx-codemirror-split-diff-editor [original]="before" [value]="after" [options]="{ revertControls: 'a-to-b' }">
 *   <button type="button" title="Revert" *ngxSplitDiffRevert="let direction">{{ direction === 'a-to-b' ? '→' : '←' }}</button>
 * </ngx-codemirror-split-diff-editor>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxSplitDiffRevert]',
})
export class NgxSplitDiffRevert {
  readonly template = inject<TemplateRef<CodeMirrorRevertContext>>(TemplateRef);

  /** Types `let direction` in the template. */
  static ngTemplateContextGuard(_dir: NgxSplitDiffRevert, _ctx: unknown): _ctx is CodeMirrorRevertContext {
    return true;
  }
}
