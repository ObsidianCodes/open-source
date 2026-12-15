import {
  DestroyRef,
  Directive,
  RendererFactory2,
  inject,
  untracked,
  type ComponentRef,
} from '@angular/core';
import { setDiagnosticsEffect, type Diagnostic } from '@codemirror/lint';
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { CODE_MIRROR_EDITOR, ɵTemplateRendererDirective } from '@obsidiancodes/ngx-codemirror';

export interface CodeMirrorLintMessageContext {
  readonly $implicit: Diagnostic;
}

/**
 * How a diagnostic's message looks, wherever CodeMirror shows it: tooltip on the text, gutter
 * tooltip, lint panel. Severity, source and action buttons around it stay CodeMirror's.
 *
 * Applies to diagnostics set while it exists. A diagnostic with its own `renderMessage` keeps it.
 *
 * @example
 * ```html
 * <ng-template ngxCodeMirrorLintMessage let-diagnostic>
 *   <strong>{{ diagnostic.source }}</strong> {{ diagnostic.message }}
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxCodeMirrorLintMessage]',
  hostDirectives: [ɵTemplateRendererDirective],
})
export class NgxCodeMirrorLintMessageDirective {
  /** Not `Renderer2`: that is the surrounding component's, and its scoped styles would reach our elements. */
  private readonly ren2Fac = inject(RendererFactory2).createRenderer(null, null);
  private readonly templateRenderer = inject<
    ɵTemplateRendererDirective<CodeMirrorLintMessageContext>
  >(ɵTemplateRendererDirective);
  private readonly rendered = new Set<ComponentRef<unknown>>();
  private destroyed = false;

  constructor() {
    inject(CODE_MIRROR_EDITOR).extension([
      // At the source: every place that shows a message calls its `renderMessage`.
      EditorState.transactionExtender.of((tr) => {
        let diagnostics: readonly Diagnostic[] | undefined;
        for (const effect of tr.effects)
          if (effect.is(setDiagnosticsEffect)) diagnostics = effect.value;
        if (!diagnostics?.some((diagnostic) => !diagnostic.renderMessage)) return null;
        // After the original: the last one wins.
        return { effects: setDiagnosticsEffect.of(diagnostics.map((d) => this.withMessage(d))) };
      }),
      // CodeMirror drops a message's element without saying so.
      EditorView.updateListener.of(() => this.sweep()),
    ]);

    inject(DestroyRef).onDestroy(() => {
      this.destroyed = true;
      for (const rendered of this.rendered) rendered.destroy();
      this.rendered.clear();
    });
  }

  private withMessage(diagnostic: Diagnostic): Diagnostic {
    if (diagnostic.renderMessage) return diagnostic;
    return { ...diagnostic, renderMessage: () => this.render(diagnostic) };
  }

  /** Gone: CodeMirror's own text, for diagnostics set before. */
  private render(diagnostic: Diagnostic): Node {
    if (this.destroyed) return this.ren2Fac.createText(diagnostic.message);
    const rendered = untracked(() => this.templateRenderer.render({ $implicit: diagnostic }));
    // Inline with the action buttons, as CodeMirror's text.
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
    _directive: NgxCodeMirrorLintMessageDirective,
    _context: unknown,
  ): _context is CodeMirrorLintMessageContext {
    return true;
  }
}
