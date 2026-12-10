import { InjectionToken, signal, type Signal } from '@angular/core';

/** The two theme modes. Detecting the OS preference is the app's job: it calls the theme service. */
export type CodeMirrorTheme = 'light' | 'dark';

/**
 * Active theme for every editor below the providing injector.
 *
 * Core only declares it: `@obsidiancodes/ngx-codemirror-theme` provides it, through
 * `provideCodeMirrorTheme()`. DI picks the nearest one, so each editor follows
 * the theme service of its own level. Default (no theme lib): a constant `'light'`,
 * CodeMirror's own default, so editors look stock.
 */
export const CODEMIRROR_ACTIVE_THEME = new InjectionToken<Signal<CodeMirrorTheme>>(
  'CODEMIRROR_ACTIVE_THEME',
  { providedIn: 'root', factory: () => signal<CodeMirrorTheme>('light').asReadonly() },
);

/** Attribute set on `.cm-editor` with the active theme. Theme CSS keys on it. */
export const CODEMIRROR_THEME_ATTRIBUTE = 'data-ngx-cm-theme';

/**
 * Attribute set on `.cm-editor` with the editor's language, by `@obsidiancodes/ngx-codemirror-language`.
 * Theme CSS keys per-language syntax overrides on it.
 */
export const CODEMIRROR_LANGUAGE_ATTRIBUTE = 'data-ngx-cm-language';
