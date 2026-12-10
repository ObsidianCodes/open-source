import { inject, type Provider } from '@angular/core';
import type { Extension } from '@codemirror/state';
import {
  CODEMIRROR_ACTIVE_THEME,
  CODEMIRROR_THEME_EXTENSIONS,
  type CodeMirrorTheme,
} from '@obsidiancodes/ngx-codemirror';
import { CODEMIRROR_THEME_CONFIG, type CodeMirrorThemeConfig } from './theme/theme-config';
import { CodeMirrorThemeService } from './theme/theme.service';

/** Kinds of `provideCodeMirrorTheme()` features. A const object, not an `enum`: erasable syntax only. */
export const CodeMirrorThemeFeatureKind = {
  Themes: 'themes',
} as const;

export type CodeMirrorThemeFeatureKind =
  (typeof CodeMirrorThemeFeatureKind)[keyof typeof CodeMirrorThemeFeatureKind];

/** A `provideCodeMirrorTheme()` feature, Angular-style (`provideRouter`, `provideHttpClient`). */
export interface CodeMirrorThemeFeature<KindT extends CodeMirrorThemeFeatureKind> {
  readonly ɵkind: KindT;
  readonly ɵproviders: Provider[];
}

/** One CodeMirror theme extension per mode. A missing mode uses stock CodeMirror. */
export type CodeMirrorThemes = Readonly<Partial<Record<CodeMirrorTheme, Extension>>>;

/**
 * The CodeMirror theme to use in each mode. Takes any CodeMirror theme: the plain `Extension`
 * every theme package exports (`oneDark`, `@uiw/codemirror-theme-*`, thememirror, or your own
 * `EditorView.theme(...)`). The editor swaps them when the theme service switches mode.
 *
 * @example
 * ```ts
 * provideCodeMirrorTheme({ initial: 'light' }, withThemes({ light: myLight, dark: oneDark }))
 * ```
 */
export function withThemes(
  themes: CodeMirrorThemes,
): CodeMirrorThemeFeature<typeof CodeMirrorThemeFeatureKind.Themes> {
  return {
    ɵkind: CodeMirrorThemeFeatureKind.Themes,
    ɵproviders: [{ provide: CODEMIRROR_THEME_EXTENSIONS, useValue: themes }],
  };
}

/**
 * Theme for every editor below this injector: a `CodeMirrorThemeService` for this level,
 * exposed to core as the active theme, plus the features' providers.
 *
 * Usually once in `app.config.ts`; again at a lower level for a separate theme there.
 * Wiring only: the logic lives in `CodeMirrorThemeService` and in each editor.
 *
 * TODO(api): compile-time check of incompatible features (pending, ngrx-toolkit approach).
 */
export function provideCodeMirrorTheme(
  config: CodeMirrorThemeConfig = {},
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
