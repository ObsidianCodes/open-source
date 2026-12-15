import { InjectionToken } from '@angular/core';
import type { MergeConfig } from '@codemirror/merge';
import type { CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/** `MergeView`'s options. Your own revert buttons: `ngxCodeMirrorRevertControl`. */
export type CodeMirrorSplitDiffConfig = Omit<MergeConfig, 'renderRevertControl'>;

export const SPLIT_DIFF_CONFIG = new InjectionToken<CodeMirrorSplitDiffConfig>(
  'CODE_MIRROR_SPLIT_DIFF_CONFIG',
  {
    factory: () => ({}),
  },
);

/**
 * Options of every split diff below. Fixed when a diff is created. Replaces the parents'.
 *
 * @example
 * ```ts
 * provideCodeMirror({}, withSplitDiff({ collapseUnchanged: {}, revertControls: 'a-to-b' }))
 * ```
 */
export function withSplitDiff(config: CodeMirrorSplitDiffConfig): CodeMirrorFeature {
  return { ɵkind: 'withSplitDiff', ɵproviders: [{ provide: SPLIT_DIFF_CONFIG, useValue: config }] };
}
