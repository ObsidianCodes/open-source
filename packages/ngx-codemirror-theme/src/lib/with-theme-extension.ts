import { inject } from '@angular/core';
import {
  CODEMIRROR_ACTIVE_THEME,
  CODEMIRROR_THEME_EXTENSIONS,
  type CodeMirrorConfigExtension,
} from '@obsidiancodes/ngx-codemirror';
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
 *   { extensions: [myLayout] },
 *   withThemeExtension({ initial: 'light', light: myLight, dark: oneDark }),
 * )
 * ```
 */
export function withThemeExtension(config: CodeMirrorThemeConfig = {}): CodeMirrorConfigExtension {
  const { light, dark } = config;
  return {
    ɵkind: 'theme',
    ɵproviders: [
      { provide: CODEMIRROR_THEME_CONFIG, useValue: config },
      CodeMirrorThemeService,
      { provide: CODEMIRROR_ACTIVE_THEME, useFactory: () => inject(CodeMirrorThemeService).theme },
      { provide: CODEMIRROR_THEME_EXTENSIONS, useValue: { light, dark } },
    ],
  };
}
