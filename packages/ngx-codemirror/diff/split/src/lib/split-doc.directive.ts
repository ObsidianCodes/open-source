import { Directive, inject } from '@angular/core';
import { CODE_MIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';
import { SPLIT_DIFF_SIDES } from './sides';

/** The changed document's side of a split diff: what is inside is for that editor only. */
@Directive({
  selector: 'ngx-code-mirror-split-doc',
  providers: [
    { provide: CODE_MIRROR_EDITOR, useFactory: () => inject(SPLIT_DIFF_SIDES).docEditor },
  ],
})
export class NgxCodeMirrorSplitDocDirective {}
