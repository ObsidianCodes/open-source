import { Directive, RendererFactory2, inject, untracked } from '@angular/core';
import { autocompletion } from '@codemirror/autocomplete';
import { EditorView, ViewPlugin } from '@codemirror/view';
import { CODE_MIRROR_EDITOR, ɵTemplateRendererDirective } from '@obsidiancodes/ngx-codemirror';
import { CompletionInfoPane, INFO_CLASS, OWN_INFO_CLASS } from './completion-info-pane';
import type { CodeMirrorCompletionContext } from './completion-context';

/**
 * The box beside the selected completion, for every completion: CodeMirror's own shows only those
 * with an `info`, and is hidden while this exists. Same place and classes as CodeMirror's box, so
 * themes style it.
 *
 * Adds `autocompletion({ tooltipClass })`: it combines with your config's `autocompletion()`.
 *
 * @example
 * ```html
 * <ng-template ngxCodeMirrorCompletionInfo let-completion>
 *   <strong>{{ completion.label }}</strong> {{ completion.detail }}
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxCodeMirrorCompletionInfo]',
  hostDirectives: [ɵTemplateRendererDirective],
})
export class NgxCodeMirrorCompletionInfoDirective {
  constructor() {
    /** Not `Renderer2`: that is the surrounding component's, and its scoped styles would reach our elements. */
    const ren2Fac = inject(RendererFactory2).createRenderer(null, null);
    const cmpRefRen = inject<ɵTemplateRendererDirective<CodeMirrorCompletionContext>>(
      ɵTemplateRendererDirective,
    );
    inject(CODE_MIRROR_EDITOR).extension([
      ViewPlugin.define(
        (view) =>
          new CompletionInfoPane(view, ren2Fac, (completion) =>
            // Untracked: CodeMirror may update inside an effect.
            untracked(() => cmpRefRen.render({ $implicit: completion })),
          ),
      ),
      // On the list while this exists: CodeMirror's box inside it is hidden. Themes stay on the page.
      autocompletion({ tooltipClass: () => OWN_INFO_CLASS }),
      EditorView.baseTheme({
        [`.${OWN_INFO_CLASS} .cm-completionInfo:not(.${INFO_CLASS})`]: { display: 'none' },
      }),
    ]);
  }

  static ngTemplateContextGuard(
    _directive: NgxCodeMirrorCompletionInfoDirective,
    _context: unknown,
  ): _context is CodeMirrorCompletionContext {
    return true;
  }
}
