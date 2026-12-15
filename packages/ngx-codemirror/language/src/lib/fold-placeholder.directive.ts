import {
  DestroyRef,
  Directive,
  Injector,
  RendererFactory2,
  inject,
  untracked,
  type ComponentRef,
} from '@angular/core';
import { codeFolding } from '@codemirror/language';
import type { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { CODE_MIRROR_EDITOR, ɵTemplateRendererDirective } from '@obsidiancodes/ngx-codemirror';
import { FOLD_ACTIONS } from './fold-actions';

/** What `ngxCodeMirrorFoldPlaceholder` gets: `let-lines`, how many lines the fold hides. */
export interface CodeMirrorFoldPlaceholderContext {
  readonly $implicit: number;
}

/**
 * Shown in place of folded code, however it was folded (gutter, keys, command). Unfolding it:
 * `ngxCodeMirrorUnfold` on a button inside.
 *
 * Adds `codeFolding({ placeholderDOM, preparePlaceholder })`: they combine with your config's
 * `codeFolding()`, unless it sets them too. What can fold comes from your config (a language, `foldService`).
 *
 * @example
 * ```html
 * <ng-template ngxCodeMirrorFoldPlaceholder let-lines>
 *   <button ngxCodeMirrorUnfold>{{ lines }} lines</button>
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxCodeMirrorFoldPlaceholder]',
  hostDirectives: [ɵTemplateRendererDirective],
})
export class NgxCodeMirrorFoldPlaceholderDirective {
  /** Not `Renderer2`: that is the surrounding component's, and its scoped styles would reach our elements. */
  private readonly ren2Fac = inject(RendererFactory2).createRenderer(null, null);
  private readonly cmpRefRen = inject<
    ɵTemplateRendererDirective<CodeMirrorFoldPlaceholderContext>
  >(ɵTemplateRendererDirective);
  private readonly injector = inject(Injector);
  private readonly rendered = new Set<ComponentRef<unknown>>();

  constructor() {
    inject(CODE_MIRROR_EDITOR).extension([
      codeFolding({
        preparePlaceholder: hiddenLines,
        placeholderDOM: (_view, unfold, lines: number) => this.render(lines, unfold),
      }),
      // CodeMirror drops a placeholder without saying so.
      EditorView.updateListener.of(() => this.sweep()),
    ]);

    inject(DestroyRef).onDestroy(() => {
      for (const rendered of this.rendered) rendered.destroy();
      this.rendered.clear();
    });
  }

  private render(lines: number, unfold: (event: Event) => void): HTMLElement {
    const injector = Injector.create({
      parent: this.injector,
      providers: [{ provide: FOLD_ACTIONS, useValue: { unfold } }],
    });
    const cmpRef = untracked(() => this.cmpRefRen.render({ $implicit: lines }, injector));
    const element: HTMLElement = cmpRef.location.nativeElement;
    // In the line, as CodeMirror's placeholder.
    this.ren2Fac.setStyle(element, 'display', 'inline');
    this.rendered.add(cmpRef);
    return element;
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
    _directive: NgxCodeMirrorFoldPlaceholderDirective,
    _context: unknown,
  ): _context is CodeMirrorFoldPlaceholderContext {
    return true;
  }
}

/** The lines a fold hides: those it joins into its first one. */
function hiddenLines(state: EditorState, range: { from: number; to: number }): number {
  return state.doc.lineAt(range.to).number - state.doc.lineAt(range.from).number;
}
