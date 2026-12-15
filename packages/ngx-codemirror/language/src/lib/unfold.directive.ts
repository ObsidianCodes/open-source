import { Directive, inject } from '@angular/core';
import { FOLD_ACTIONS } from './fold-actions';

/** Unfolds the code of the `ngxCodeMirrorFoldPlaceholder` it is in. */
@Directive({
  selector: 'button[ngxCodeMirrorUnfold]',
  host: { type: 'button', '(click)': 'unfold($event)' },
})
export class NgxCodeMirrorUnfoldDirective {
  private readonly actions = inject(FOLD_ACTIONS);

  protected unfold(event: Event): void {
    this.actions.unfold(event);
  }
}
