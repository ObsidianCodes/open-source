import { InjectionToken } from '@angular/core';
import type { unifiedMergeView } from '@codemirror/merge';
import type { CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

type UnifiedMergeConfig = Parameters<typeof unifiedMergeView>[0];

/** `unifiedMergeView()`'s options. `original` is the editor's input. */
export interface CodeMirrorUnifiedDiffConfig extends Omit<
  UnifiedMergeConfig,
  'original' | 'mergeControls'
> {
  /** Accept / reject buttons on each change. Default `true`. Your own: `ngxCodeMirrorChunkControls`. */
  readonly mergeControls?: boolean;
}

export const UNIFIED_DIFF_CONFIG = new InjectionToken<CodeMirrorUnifiedDiffConfig>(
  'CODE_MIRROR_UNIFIED_DIFF',
  {
    factory: () => ({}),
  },
);

/**
 * Options of every unified diff below. Fixed when a diff is created. Replaces the parents'.
 *
 * @example
 * ```ts
 * provideCodeMirror({}, withUnifiedDiff({ collapseUnchanged: { margin: 2 } }))
 * ```
 */
export function withUnifiedDiff(config: CodeMirrorUnifiedDiffConfig): CodeMirrorFeature {
  return {
    ɵkind: 'withUnifiedDiff',
    ɵproviders: [{ provide: UNIFIED_DIFF_CONFIG, useValue: config }],
  };
}
