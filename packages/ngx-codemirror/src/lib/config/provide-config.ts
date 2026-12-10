import { InjectionToken, inject, type Provider } from '@angular/core';
import { CODEMIRROR_DEFAULT_CONFIG, mergeCodeMirrorConfig, type CodeMirrorConfig } from './config';

/**
 * Resolved root config. Falls back to defaults when nothing is provided.
 * The closest `provideCodeMirrorConfig()` wins, merged over its parents.
 */
export const CODEMIRROR_CONFIG = new InjectionToken<CodeMirrorConfig>('CODEMIRROR_CONFIG', {
  providedIn: 'root',
  factory: () => CODEMIRROR_DEFAULT_CONFIG,
});

/**
 * Provide root editor config. Works in `bootstrapApplication`, route `providers`,
 * or a component's `providers`. Each level merges on top of its parent.
 *
 * Returns `Provider[]` (not `EnvironmentProviders`) on purpose, so component-level use stays legal.
 */
export function provideCodeMirrorConfig(config: Partial<CodeMirrorConfig> = {}): Provider[] {
  return [
    {
      provide: CODEMIRROR_CONFIG,
      useFactory: () => {
        const parent =
          inject(CODEMIRROR_CONFIG, { skipSelf: true, optional: true }) ??
          CODEMIRROR_DEFAULT_CONFIG;
        return mergeCodeMirrorConfig(parent, config);
      },
    },
  ];
}
