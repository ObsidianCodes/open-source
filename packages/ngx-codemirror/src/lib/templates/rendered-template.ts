import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  type Injector,
  type TemplateRef,
} from '@angular/core';

/** Internal: the element CodeMirror places, with a template in it.
 *
 * called by `ɵTemplateRendererDirective` to render a template in a component container.
 *
 */
@Component({
  selector: 'ngx-code-mirror-rendered-template',
  imports: [NgTemplateOutlet],
  template: `
    <ng-container
      [ngTemplateOutlet]="template()"
      [ngTemplateOutletContext]="context()"
      [ngTemplateOutletInjector]="injector()"
    />
  `,
  styles: ':host { display: block; }',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RenderedTemplate {
  readonly template = input.required<TemplateRef<unknown>>();
  readonly context = input<unknown>();
  readonly injector = input<Injector>();
}
