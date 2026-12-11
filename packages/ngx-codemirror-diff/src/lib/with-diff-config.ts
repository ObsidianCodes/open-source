import { InjectionToken } from '@angular/core';
import type { DiffConfig } from '@codemirror/merge';
import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/**
 * Diff defaults: values only. Shared by every diff mode (`/unified`, later `/split`).
 * Each instance may override them. Unset: CodeMirror's default.
 *
 * Type-only import of `@codemirror/merge`: this entry point pulls in no merge code.
 */
export interface CodeMirrorDiffConfig {
  /** Diff algorithm options. CodeMirror default `{ scanLimit: 500 }`. */
  readonly diffConfig?: DiffConfig;
  /** Mark inserted and deleted text inside changed chunks. CodeMirror default `true`. */
  readonly highlightChanges?: boolean;
  /** Gutter marker next to changed lines. CodeMirror default `true`. */
  readonly gutter?: boolean;
  /**
   * Collapse long unchanged stretches. `margin`: lines kept around a change (default 3).
   * `minSize`: fewest lines worth collapsing (default 4). Unset: nothing collapses.
   */
  readonly collapseUnchanged?: { readonly margin?: number; readonly minSize?: number };
}

/**
 * Internal: the nearest `withDiffConfig()` values, `{}` without one.
 * Exported (`ɵ`) only for this package's secondary entry points. Not public API.
 */
export const ɵCODEMIRROR_DIFF_CONFIG = new InjectionToken<CodeMirrorDiffConfig>('CODEMIRROR_DIFF_CONFIG', {
  factory: () => ({}),
});

/**
 * Diff defaults for every diff below this injector. Pass it to `provideCodeMirrorConfig()`.
 * Adds no extension by itself: a diff mode (`ngxUnifiedDiff` from `/unified`) reads it.
 * A lower level replaces the parent's.
 *
 * @example
 * ```ts
 * provideCodeMirrorConfig({}, withDiffConfig({ gutter: false, collapseUnchanged: { margin: 2 } }))
 * ```
 */
export function withDiffConfig(config: CodeMirrorDiffConfig = {}): CodeMirrorFeature<'diff'> {
  return createCodeMirrorFeature('diff', {
    providers: [{ provide: ɵCODEMIRROR_DIFF_CONFIG, useValue: config }],
  });
}
