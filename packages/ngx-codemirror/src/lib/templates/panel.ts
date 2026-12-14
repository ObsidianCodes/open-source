import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';
import { showPanel } from '@codemirror/view';
import { CODE_MIRROR_EDITOR } from '../editor/handle';

/**
 * A panel of the editor it is in, below the text (or above: `top`). Stays in view while the text scrolls.
 * Shown as long as it exists: use `@if` to close it.
 *
 * @example
 * ```html
 * <ngx-code-mirror-editor [doc]="source()">
 *   <ngx-code-mirror-panel>
 *     <ngx-code-mirror-panel-header>Problems</ngx-code-mirror-panel-header>
 *     <ngx-code-mirror-panel-content>{{ count() }} found</ngx-code-mirror-panel-content>
 *   </ngx-code-mirror-panel>
 * </ngx-code-mirror-editor>
 * ```
 */
@Component({
  selector: 'ngx-code-mirror-panel',
  template: `
    <ng-content select="ngx-code-mirror-panel-header" />
    <ng-content select="ngx-code-mirror-panel-content" />
    <ng-content />
    <ng-content select="ngx-code-mirror-panel-footer" />
  `,
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodeMirrorPanel {
  /** Above the text. */
  readonly top = input(false, { transform: booleanAttribute });

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    inject(CODE_MIRROR_EDITOR).extension(() => {
      const top = this.top();
      return showPanel.of(() => ({ dom: element, top }));
    });
  }
}
