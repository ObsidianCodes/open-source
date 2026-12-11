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
 * An extension passed to `provideCodeMirrorConfig()`, Angular-style (`provideRouter`, `provideHttpClient`).
 * Extension libs build one through a `with<Name>Extension()` function, e.g. `withThemeExtension()`.
 */
export interface CodeMirrorConfigExtension {
  /** Unique per extension, e.g. 'theme'. Passing the same kind twice throws in dev mode. */
  readonly ɵkind: string;
  readonly ɵproviders: Provider[];
}

/**
 * Provide root editor config, plus any `with<Name>Extension()`. Works in `bootstrapApplication`,
 * route `providers`, or a component's `providers`. Each level merges on top of its parent.
 *
 * Returns `Provider[]` (not `EnvironmentProviders`) on purpose, so component-level use stays legal.
 *
 * @example
 * ```ts
 * provideCodeMirrorConfig(
 *   { extensions: [myLayout] },
 *   withThemeExtension({ initial: 'light', light: myLight, dark: oneDark }),
 * )
 * ```
 */
export function provideCodeMirrorConfig(
  config: Partial<CodeMirrorConfig> = {},
  ...extensions: CodeMirrorConfigExtension[]
): Provider[] {
  if (typeof ngDevMode === 'undefined' || ngDevMode) {
    assertNoDuplicateExtensions(extensions);
  }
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
    ...extensions.flatMap((extension) => extension.ɵproviders),
  ];
}

function assertNoDuplicateExtensions(extensions: CodeMirrorConfigExtension[]): void {
  const seen = new Set<string>();
  for (const { ɵkind } of extensions) {
    if (seen.has(ɵkind)) {
      throw new Error(`provideCodeMirrorConfig: "${ɵkind}" extension passed more than once.`);
    }
    seen.add(ɵkind);
  }
}
