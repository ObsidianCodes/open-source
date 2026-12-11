import { InjectionToken } from '@angular/core';
import type { Extension } from '@codemirror/state';
import type { CodeMirrorTheme } from '@obsidiancodes/ngx-codemirror';

/** Config of `withThemeExtension()`. */
export interface CodeMirrorThemeConfig {
  /**
   * Starting theme. Default `'light'`.
   * A value, never a signal: switch at runtime with `CodeMirrorThemeService`.
   */
  readonly initial?: CodeMirrorTheme;
  /** CodeMirror theme for light mode. Missing: stock CodeMirror. */
  readonly light?: Extension;
  /** CodeMirror theme for dark mode. Missing: stock CodeMirror. */
  readonly dark?: Extension;
}

export const CODEMIRROR_THEME_CONFIG = new InjectionToken<CodeMirrorThemeConfig>(
  'CODEMIRROR_THEME_CONFIG',
);
