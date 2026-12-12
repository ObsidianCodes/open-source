import { Directive, inject } from '@angular/core';
import { lineNumbers } from '@codemirror/view';
import { CODEMIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';

/**
 * Demo feature directive: CodeMirror's `lineNumbers()` on the editor it sits on, nothing more.
 * Works on any element that provides `CODEMIRROR_EDITOR`: `<ngx-codemirror-editor>`, or one side
 * of a split diff (`<ngx-codemirror-split-value>`). Removed when the directive goes.
 */
@Directive({
  selector: '[appLineNumbers]',
})
export class LineNumbers {
  protected readonly extension = inject(CODEMIRROR_EDITOR).extension(lineNumbers());
}
