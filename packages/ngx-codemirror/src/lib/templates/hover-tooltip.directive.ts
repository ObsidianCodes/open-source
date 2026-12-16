import { Directive, booleanAttribute, inject, input, untracked } from '@angular/core';
import { hoverTooltip } from '@codemirror/view';
import { CODE_MIRROR_EDITOR } from '../editor/token';
import { CODE_MIRROR_HOVER_SOURCE } from './hover-source';
import { ɵTemplateRendererDirective } from './template-renderer.directive';

/**
 * The tooltip shown when the pointer rests on the text. `let-x` is the word there, as
 * `CodeMirrorHoveredWord`. To show something else: `withHoverSource()` in `provideCodeMirror()`.
 *
 * @example
 * ```html
 * <ng-template ngxCodeMirrorHoverTooltip let-word>{{ word.text }}</ng-template>
 * ```
 *
 * `let-x` is `any`: its type can't come from DI. For a type, or for several tooltips with a source each,
 * write a directive with this one as host directive, its own provider and `ngTemplateContextGuard`.
 */
@Directive({
  selector: 'ng-template[ngxCodeMirrorHoverTooltip]',
  hostDirectives: [ɵTemplateRendererDirective],
})
export class NgxCodeMirrorHoverTooltipDirective {
  /** Milliseconds before it shows. Unset: CodeMirror's 300. */
  readonly hoverTime = input<number>();
  /** Hide it when the text or the selection changes. */
  readonly hideOnChange = input(false, { transform: booleanAttribute });

  constructor() {
    const source = inject(CODE_MIRROR_HOVER_SOURCE);
    const renderer = inject<ɵTemplateRendererDirective<{ $implicit: unknown }>>(
      ɵTemplateRendererDirective,
    );
    inject(CODE_MIRROR_EDITOR).extension(() =>
      hoverTooltip(
        async (view, pos, side) => {
          // keep untracked to avoid re-rendering if called reactively
          const hover = await untracked(() => source.hoverAt(view, pos, side));
          if (!hover) return null;
          const { data, ...range } = hover;
          return {
            ...range,
            create: () => {
              const rendered = renderer.render({ $implicit: data });
              return { dom: rendered.location.nativeElement, destroy: () => rendered.destroy() };
            },
          };
        },
        { hoverTime: this.hoverTime() ?? 300, hideOnChange: this.hideOnChange() },
      ),
    );
  }
}
