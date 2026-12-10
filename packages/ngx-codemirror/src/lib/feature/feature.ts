import { InjectionToken, inject, type Provider } from '@angular/core';
import type { Extension } from '@codemirror/state';

/**
 * Plugin contract. Every feature lib (lint, search, ...) turns its config
 * into one of these via `provideCodeMirrorFeature()`.
 */
export interface CodeMirrorFeature {
  /** Unique per feature, e.g. 'lint'. A child level replaces the parent's feature of the same kind. */
  readonly kind: string;
  readonly extensions: Extension;
}

/** Features declared at one injector level. Multi, so siblings at the same level coexist. */
const CODEMIRROR_LOCAL_FEATURES = new InjectionToken<readonly CodeMirrorFeature[]>(
  'CODEMIRROR_LOCAL_FEATURES',
);

/**
 * All features visible from an injector: this level's, plus the inherited ones
 * from parent levels. The editor reads this.
 *
 * Why not a plain multi token: Angular multi providers don't merge across levels.
 * A component providing lint would hide commands provided at root.
 */
export const CODEMIRROR_FEATURES = new InjectionToken<readonly CodeMirrorFeature[]>(
  'CODEMIRROR_FEATURES',
  { providedIn: 'root', factory: () => [] },
);

/**
 * Building block for feature libs: `provideCodeMirrorLintConfig()` etc. call this.
 * `extensions` runs in an injection context, so it may `inject()`.
 *
 * TODO(api): same-kind merge across levels (child partial over parent config)
 * instead of plain replace?
 */
export function provideCodeMirrorFeature(kind: string, extensions: () => Extension): Provider[] {
  return [
    {
      provide: CODEMIRROR_LOCAL_FEATURES,
      multi: true,
      useFactory: (): CodeMirrorFeature => ({ kind, extensions: extensions() }),
    },
    // Repeated by each feature at a level. Identical factory, so whichever wins is fine.
    {
      provide: CODEMIRROR_FEATURES,
      useFactory: () => {
        const parent = inject(CODEMIRROR_FEATURES, { skipSelf: true, optional: true }) ?? [];
        const local = inject(CODEMIRROR_LOCAL_FEATURES, { self: true });
        const overridden = new Set(local.map((f) => f.kind));
        return [...parent.filter((f) => !overridden.has(f.kind)), ...local];
      },
    },
  ];
}
