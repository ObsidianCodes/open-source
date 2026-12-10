import type { Provider } from '@angular/core';
import { lintGutter, linter, type LintSource } from '@codemirror/lint';
import { provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

/**
 * Diagnostics: squiggles, hover tooltips, optional gutter markers.
 *
 * TODO(api): multiple sources? map signal-forms `errors` to diagnostics?
 * lint theme (squiggle colours)? Angular-friendly source (Observable/signal/DI-aware)?
 */
export interface CodeMirrorLintConfig {
  /** Returns `Diagnostic[]` for the current doc. Sync or async: language service, worker, backend. */
  source: LintSource;
  /** Passed through to `linter()`: delay, needsRefresh, markerFilter... */
  options?: Parameters<typeof linter>[1];
  /** Show the lint gutter. Default `true`. */
  gutter?: boolean;
}

export function provideCodeMirrorLintConfig(config: CodeMirrorLintConfig): Provider[] {
  return provideCodeMirrorFeature('lint', () => [
    linter(config.source, config.options),
    config.gutter === false ? [] : lintGutter(),
  ]);
}
