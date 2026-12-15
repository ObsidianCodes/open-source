import {
  Directive,
  TemplateRef,
  ViewContainerRef,
  inject,
  inputBinding,
  type ComponentRef,
  type Injector,
} from '@angular/core';
import { RenderedTemplate } from './rendered-template';

/**
 * Internal (`ɵ`): host directive of the `ng-template` directives whose template CodeMirror places.
 * What it renders is change-detected with the template's surroundings, and destroyed with them at the latest.
 */
@Directive()
export class ɵTemplateRendererDirective<C> {
  private readonly template = inject<TemplateRef<C>>(TemplateRef);
  private readonly container = inject(ViewContainerRef);

  /** `injector`:
   * what the template can inject,
   * on top of what it can where it is written.
   *
   * Renders the template in a component container
   *  */
  render(context: C, injector?: Injector): ComponentRef<unknown> {
    const rendered = this.container.createComponent(RenderedTemplate, {
      bindings: [
        inputBinding('template', () => this.template),
        inputBinding('context', () => context),
        inputBinding('injector', () => injector),
      ],
    });
    // Now, not on the next change detection: CodeMirror measures it right away.
    rendered.changeDetectorRef.detectChanges();
    return rendered;
  }
}
