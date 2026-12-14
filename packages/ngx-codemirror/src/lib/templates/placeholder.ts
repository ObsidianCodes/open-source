import { ChangeDetectionStrategy, Component, ElementRef, inject } from "@angular/core";
import { EditorView, placeholder } from "@codemirror/view";
import { CODE_MIRROR_EDITOR } from "../editor/handle";

/**
 * Shown while the editor it is in has no text.
 *
 * @example
 * ```html
 * <ngx-code-mirror-editor>
 * <ngx-code-mirror-placeholder>
 *  Type here ...
 * </ngx-code-mirror-placeholder>
 * </ngx-code-mirror-editor>
 * ```
 */
@Component({
  selector: "ngx-code-mirror-placeholder",
  template: "<ng-content />",
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodeMirrorPlaceholder {
  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    inject(CODE_MIRROR_EDITOR).extension([
      placeholder(() => element),
      // CodeMirror hides the element from screen readers: they get its text.
      EditorView.contentAttributes.of(() => ({ "aria-placeholder": element.textContent.trim() })),
    ]);
  }
}
