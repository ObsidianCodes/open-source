import { Directive, InjectionToken } from '@angular/core';
import { foldGutter } from '@codemirror/language';
import type { Extension } from '@codemirror/state';

/**
 * The fold gutter, named by a token: a level below provides it again to replace it. Two raw
 * `foldGutter()` at two levels would be two columns.
 */
export const FOLD_GUTTER = new InjectionToken<Extension>('FOLD_GUTTER', {
  factory: () => foldGutter({ openText: '▾', closedText: '▸' }),
});

/** On one editor: its fold gutter shows − and +, its neighbours keep the route's. */
@Directive({
  selector: '[appPlusMinusFolds]',
  providers: [{ provide: FOLD_GUTTER, useValue: foldGutter({ openText: '−', closedText: '+' }) }],
})
export class PlusMinusFolds {}
