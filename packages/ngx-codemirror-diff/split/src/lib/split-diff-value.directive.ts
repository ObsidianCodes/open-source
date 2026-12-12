import { Directive, inject } from '@angular/core';
import { CODEMIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';
import { NgxSplitDiffEditor } from './ngx-split-diff-editor';

/**
 * Side b (the value) of the enclosing split diff, as an element: provides it as
 * `CODEMIRROR_EDITOR`, so feature directives on it apply to that editor only. Renders nothing.
 * See `ngx-codemirror-split-original`.
 *
 * @example
 * ```html
 * <ngx-codemirror-split-diff-editor [original]="before" [value]="after">
 *   <ngx-codemirror-split-value appLineNumbers />
 * </ngx-codemirror-split-diff-editor>
 * ```
 */
@Directive({
  selector: 'ngx-codemirror-split-value',
  providers: [{ provide: CODEMIRROR_EDITOR, useFactory: () => inject(NgxSplitDiffEditor).b }],
})
export class NgxSplitDiffValue {}
