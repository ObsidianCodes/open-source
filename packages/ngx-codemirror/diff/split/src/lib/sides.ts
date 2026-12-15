import { InjectionToken } from '@angular/core';
import type { CodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';

/** A split diff's two editors. */
export interface SplitDiffSides {
  readonly originalEditor: CodeMirrorEditor;
  readonly docEditor: CodeMirrorEditor;
}
export const SPLIT_DIFF_SIDES = new InjectionToken<SplitDiffSides>('CODE_MIRROR_SPLIT_DIFF_SIDES');
