import { Directive, TemplateRef, inject } from '@angular/core';

/**
 * The unified diff's reject button: `<button *ngxUnifiedDiffReject>`, one instance per changed chunk.
 * The diff rejects on its `mousedown`. See `ngxUnifiedDiffAccept`.
 */
@Directive({
  selector: 'ng-template[ngxUnifiedDiffReject]',
})
export class NgxUnifiedDiffReject {
  readonly template = inject<TemplateRef<void>>(TemplateRef);
}
