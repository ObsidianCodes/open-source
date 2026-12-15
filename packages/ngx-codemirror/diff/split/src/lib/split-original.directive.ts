import { Directive, inject } from '@angular/core';
import { CODE_MIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';
import { SPLIT_DIFF_SIDES } from './sides';

/**
 * The original's side of a split diff: what is inside is for that editor only.
 *
 * @example
 * ```html
 * <ngx-code-mirror-split-original><ngx-code-mirror-panel>Before</ngx-code-mirror-panel></ngx-code-mirror-split-original>
 * ```
 */
@Directive({
  selector: 'ngx-code-mirror-split-original',
  providers: [
    { provide: CODE_MIRROR_EDITOR, useFactory: () => inject(SPLIT_DIFF_SIDES).originalEditor },
  ],
})
export class NgxCodeMirrorSplitOriginalDirective {}
