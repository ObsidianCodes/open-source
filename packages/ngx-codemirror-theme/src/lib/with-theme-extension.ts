import { inject } from '@angular/core';
import { CODEMIRROR_THEME, createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';
import { CODEMIRROR_THEME_CONFIG, type CodeMirrorThemeConfig } from './theme/theme-config';
import { CodeMirrorThemeService } from './theme/theme.service';

/**
 * Theme for every editor below this injector: a `CodeMirrorThemeService` for this level,
 * exposed to core as the active theme, plus the CodeMirror theme for each mode.
 * Pass it to `provideCodeMirrorConfig()`.
 *
 * `light` / `dark` take any CodeMirror theme: the plain `Extension` every theme package exports
 * (`oneDark`, `@uiw/codemirror-theme-*`, thememirror, or your own `EditorView.theme(...)`).
 * A missing mode uses stock CodeMirror.
 *
 * Usually once in `app.config.ts`; again at a lower level for a separate theme there.
 * Wiring only: the logic lives in `CodeMirrorThemeService` and in each editor.
 *
 * @example
 * ```ts
 * provideCodeMirrorConfig(
 *   { tabSize: 2 },
 *   withThemeExtension({ initial: 'light', light: myLight, dark: oneDark }),
 * )
 * ```
 */
export function withThemeExtension(config: CodeMirrorThemeConfig = {}): CodeMirrorFeature<'theme'> {
  const { light, dark } = config;
  // No extensions of its own: core's editor follows `CODEMIRROR_THEME` (swaps on mode change).
  return createCodeMirrorFeature('theme', {
    providers: [
      { provide: CODEMIRROR_THEME_CONFIG, useValue: config },
      CodeMirrorThemeService,
      {
        provide: CODEMIRROR_THEME,
        useFactory: () => ({ active: inject(CodeMirrorThemeService).theme, extensions: { light, dark } }),
      },
    ],
  });
}
