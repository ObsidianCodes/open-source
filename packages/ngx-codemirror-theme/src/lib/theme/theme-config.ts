import { InjectionToken } from '@angular/core';
import type { CodeMirrorTheme } from '@obsidiancodes/ngx-codemirror';

/** Common config of `provideCodeMirrorTheme()`, whatever features follow. */
export interface CodeMirrorThemeConfig {
  /**
   * Starting theme. Default `'light'`.
   * A value, never a signal: switch at runtime with `CodeMirrorThemeService`.
   */
  readonly initial?: CodeMirrorTheme;
}

export const CODEMIRROR_THEME_CONFIG = new InjectionToken<CodeMirrorThemeConfig>(
  'CODEMIRROR_THEME_CONFIG',
);
