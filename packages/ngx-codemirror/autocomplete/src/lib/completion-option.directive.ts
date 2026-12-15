import {
  DestroyRef,
  Directive,
  RendererFactory2,
  inject,
  input,
  untracked,
  type ComponentRef,
} from '@angular/core';
import { autocompletion, type Completion } from '@codemirror/autocomplete';
import { EditorView } from '@codemirror/view';
import { CODE_MIRROR_EDITOR, ɵTemplateRendererDirective } from '@obsidiancodes/ngx-codemirror';
import type { CodeMirrorCompletionContext } from './completion-context';

/**
 * Your content in each row of the completion list, at `position`: CodeMirror's own parts are the
 * icon at 20, the label at 50, the detail at 80.
 *
 * Adds `autocompletion({ addToOptions })`: it combines with your config's `autocompletion()`.
 *
 * @example
 * ```html
 * <ng-template ngxCodeMirrorCompletionOption [position]="90" let-completion>
 *   @if (completion.boost) { <b>★</b> }
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxCodeMirrorCompletionOption]',
  hostDirectives: [ɵTemplateRendererDirective],
})
export class NgxCodeMirrorCompletionOptionDirective {
  /** Not `Renderer2`: that is the surrounding component's, and its scoped styles would reach our elements. */
  private readonly ren2Fac = inject(RendererFactory2).createRenderer(null, null);
  private readonly templateRenderer = inject<
    ɵTemplateRendererDirective<CodeMirrorCompletionContext>
  >(ɵTemplateRendererDirective);

  /** Where in the row, among CodeMirror's parts: icon 20, label 50, detail 80. */
  readonly position = input.required<number>();

  private readonly rendered = new Set<ComponentRef<unknown>>();

  constructor() {
    inject(CODE_MIRROR_EDITOR).extension(() => [
      autocompletion({
        addToOptions: [
          { position: this.position(), render: (completion) => this.render(completion) },
        ],
      }),
      // CodeMirror drops a row without saying so.
      EditorView.updateListener.of(() => this.sweep()),
    ]);

    inject(DestroyRef).onDestroy(() => {
      for (const rendered of this.rendered) rendered.destroy();
      this.rendered.clear();
    });
  }

  private render(completion: Completion): Node {
    const rendered = untracked(() => this.templateRenderer.render({ $implicit: completion }));
    // Its content sits in the row as CodeMirror's parts do.
    this.ren2Fac.setStyle(rendered.location.nativeElement, 'display', 'contents');
    this.rendered.add(rendered);
    return rendered.location.nativeElement;
  }

  /** Untracked: CodeMirror may update inside an effect. */
  private sweep(): void {
    untracked(() => {
      for (const rendered of this.rendered) {
        if (rendered.location.nativeElement.isConnected) continue;
        rendered.destroy();
        this.rendered.delete(rendered);
      }
    });
  }

  static ngTemplateContextGuard(
    _directive: NgxCodeMirrorCompletionOptionDirective,
    _context: unknown,
  ): _context is CodeMirrorCompletionContext {
    return true;
  }
}
