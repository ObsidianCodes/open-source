import { InjectionToken, type Signal } from '@angular/core';
import type { MergeView } from '@codemirror/merge';

/**
 * What a split diff is, for directives on `<ngx-codemirror-split-diff-editor>` that need both sides
 * (revert controls, chunk navigation). Implemented by the component, which provides itself
 * as {@link CODEMIRROR_SPLIT_DIFF}.
 */
export interface CodeMirrorSplitDiff {
  /** The `MergeView` (editors `a` and `b`). `null` before it renders and after destroy. */
  readonly merge: Signal<MergeView | null>;
}

/** The nearest {@link CodeMirrorSplitDiff}: the split diff component on this element. */
export const CODEMIRROR_SPLIT_DIFF = new InjectionToken<CodeMirrorSplitDiff>('CODEMIRROR_SPLIT_DIFF');
