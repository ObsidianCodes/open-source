import { inject, type Provider } from '@angular/core';
import { EditorView } from '@codemirror/view';
import { CODEMIRROR_ACTIVE_THEME, provideCodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';
import { buildBaseThemeSpec, buildTokensThemeSpec } from './theme/theme-specs';
import {
  CODEMIRROR_THEME_CONFIG,
  CODEMIRROR_THEME_TOKENS,
  type CodeMirrorThemeConfig,
} from './theme/theme-config';
import { CodeMirrorThemeService } from './theme/theme.service';
import type { CodeMirrorThemeTokens } from './tokens/tokens';

/** Kinds of `provideCodeMirrorTheme()` features. A const object, not an `enum`: erasable syntax only. */
export const CodeMirrorThemeFeatureKind = {
  Tokens: 'tokens',
} as const;

export type CodeMirrorThemeFeatureKind =
  (typeof CodeMirrorThemeFeatureKind)[keyof typeof CodeMirrorThemeFeatureKind];

/** A `provideCodeMirrorTheme()` feature, Angular-style (`provideRouter`, `provideHttpClient`). */
export interface CodeMirrorThemeFeature<KindT extends CodeMirrorThemeFeatureKind> {
  readonly ɵkind: KindT;
  readonly ɵproviders: Provider[];
}

/**
 * Your token values, per theme. Values are names of CSS variables you define in your CSS
 * (or that Tailwind defines): `{ default: { guttersBackground: '--color-zinc-100' } }`.
 * Only needed for custom tokens: without it the editor uses the preset / built-in values.
 */
export function withThemeTokens(
  tokens: CodeMirrorThemeTokens,
): CodeMirrorThemeFeature<typeof CodeMirrorThemeFeatureKind.Tokens> {
  return {
    ɵkind: CodeMirrorThemeFeatureKind.Tokens,
    ɵproviders: [{ provide: CODEMIRROR_THEME_TOKENS, useValue: tokens }],
  };
}

// Built once, shared by every level: it only depends on the token catalogue.
let baseTheme: ReturnType<typeof EditorView.theme> | undefined;
const getBaseTheme = () => (baseTheme ??= EditorView.theme(buildBaseThemeSpec()));

/**
 * Theme for every editor below this injector: a `CodeMirrorThemeService` for this level,
 * the CSS-variable base theme, and the features' providers.
 *
 * Usually once in `app.config.ts`; again at a lower level for a separate theme there.
 * Wiring only: the logic lives in `CodeMirrorThemeService` and in each editor.
 *
 * TODO(api): compile-time check of incompatible features (pending, ngrx-toolkit approach).
 */
export function provideCodeMirrorTheme(
  config: CodeMirrorThemeConfig,
  ...features: CodeMirrorThemeFeature<CodeMirrorThemeFeatureKind>[]
): Provider[] {
  if (typeof ngDevMode === 'undefined' || ngDevMode) {
    assertNoDuplicateFeatures(features);
  }
  return [
    { provide: CODEMIRROR_THEME_CONFIG, useValue: config },
    CodeMirrorThemeService,
    { provide: CODEMIRROR_ACTIVE_THEME, useFactory: () => inject(CodeMirrorThemeService).theme },
    ...features.flatMap((feature) => feature.ɵproviders),
    provideCodeMirrorFeature('theme', () => [
      getBaseTheme(),
      EditorView.theme(buildTokensThemeSpec(inject(CODEMIRROR_THEME_TOKENS, { optional: true }))),
    ]),
  ];
}

function assertNoDuplicateFeatures(
  features: CodeMirrorThemeFeature<CodeMirrorThemeFeatureKind>[],
): void {
  const seen = new Set<CodeMirrorThemeFeatureKind>();
  for (const { ɵkind } of features) {
    if (seen.has(ɵkind)) {
      throw new Error(`provideCodeMirrorTheme: "${ɵkind}" feature passed more than once.`);
    }
    seen.add(ɵkind);
  }
}
