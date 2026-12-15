import {
  DestroyRef,
  Directive,
  Renderer2,
  inject,
  untracked,
  type ComponentRef,
} from '@angular/core';
import type { MergeConfig } from '@codemirror/merge';
import { ɵTemplateRendererDirective } from '@obsidiancodes/ngx-codemirror';

/** Which way a revert button copies a change: `a` is the original, `b` the changed document. */
export type CodeMirrorRevertDirection = NonNullable<MergeConfig['revertControls']>;

export interface CodeMirrorRevertContext {
  readonly $implicit: CodeMirrorRevertDirection;
}

/**
 * The control between the editors of a split diff, one per change. Pressing it reverts that change.
 * Direction: `withSplitDiff({ revertControls })`, else `'a-to-b'` (the original's text comes back).
 *
 * @example
 * ```html
 * <ng-template ngxCodeMirrorRevertControl let-direction>
 *   <button aria-label="Revert this change">{{ direction === 'a-to-b' ? '→' : '←' }}</button>
 * </ng-template>
 * ```
 */
@Directive({
  selector: 'ng-template[ngxCodeMirrorRevertControl]',
  hostDirectives: [ɵTemplateRendererDirective],
})
export class NgxCodeMirrorRevertControlDirective {
  private readonly ren2 = inject(Renderer2);
  private readonly templateRenderer = inject<ɵTemplateRendererDirective<CodeMirrorRevertContext>>(
    ɵTemplateRendererDirective,
  );
  private readonly rendered = new Set<ComponentRef<unknown>>();
  /** CodeMirror removes a control without saying so, and never puts it back. */
  private readonly observer = new MutationObserver(() => this.sweep());

  constructor() {
    inject(DestroyRef).onDestroy(() => this.observer.disconnect());
  }

  /** For `renderRevertControl`. CodeMirror positions the element, and reverts on its `mousedown`. */
  render(direction: CodeMirrorRevertDirection): HTMLElement {
    const cmpRef = untracked(() => this.templateRenderer.render({ $implicit: direction }));
    const element: HTMLElement = cmpRef.location.nativeElement;
    this.ren2.setStyle(element, 'position', 'absolute');
    this.ren2.setStyle(element, 'width', '100%');
    // A key press makes a click, without `mousedown`.
    const unlisten = this.ren2.listen(element, 'click', (event: MouseEvent) => {
      if (event.detail === 0)
        element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    });
    cmpRef.onDestroy(unlisten);
    this.rendered.add(cmpRef);
    return element;
  }

  /** Follows the `MergeView` with this element, instead of the one before. */
  watch(element: HTMLElement): void {
    this.sweep();
    this.observer.disconnect();
    this.observer.observe(element, { childList: true, subtree: true });
  }

  private sweep(): void {
    for (const rendered of this.rendered) {
      if (rendered.location.nativeElement.isConnected) continue;
      rendered.destroy();
      this.rendered.delete(rendered);
    }
  }

  static ngTemplateContextGuard(
    _directive: NgxCodeMirrorRevertControlDirective,
    _context: unknown,
  ): _context is CodeMirrorRevertContext {
    return true;
  }
}
