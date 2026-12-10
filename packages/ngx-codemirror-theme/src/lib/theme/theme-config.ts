import { InjectionToken } from '@angular/core';
import type { CodeMirrorTheme } from '@obsidiancodes/ngx-codemirror';
import type { CodeMirrorThemeTokens } from '../tokens/tokens';

/** Common config of `provideCodeMirrorTheme()`, whatever features follow. */
export interface CodeMirrorThemeConfig {
  /** Starting theme. A value, never a signal: switch at runtime with `CodeMirrorThemeService`. */
  readonly initial: CodeMirrorTheme;
}

export const CODEMIRROR_THEME_CONFIG = new InjectionToken<CodeMirrorThemeConfig>(
  'CODEMIRROR_THEME_CONFIG',
);

/** Set by `withThemeTokens()`. A level without it inherits the nearest parent's tokens through DI. */
export const CODEMIRROR_THEME_TOKENS = new InjectionToken<CodeMirrorThemeTokens>(
  'CODEMIRROR_THEME_TOKENS',
);
