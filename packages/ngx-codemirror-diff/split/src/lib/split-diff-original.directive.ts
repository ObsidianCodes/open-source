import { Directive, inject } from '@angular/core';
import { CODEMIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';
import { NgxSplitDiffEditor } from './ngx-split-diff-editor';

/**
 * Side a (the original) of the enclosing split diff, as an element: provides it as
 * `CODEMIRROR_EDITOR`, so feature directives on it apply to that editor only. Renders nothing.
 * Directives that don't care which side use the split diff's config instead (both editors).
 *
 * @example
 * ```html
 * <ngx-codemirror-split-diff-editor [original]="before" [value]="after">
 *   <ngx-codemirror-split-original appLineNumbers />
 * </ngx-codemirror-split-diff-editor>
 * ```
 */
@Directive({
  selector: 'ngx-codemirror-split-original',
  providers: [{ provide: CODEMIRROR_EDITOR, useFactory: () => inject(NgxSplitDiffEditor).a }],
})
export class NgxSplitDiffOriginal {}
