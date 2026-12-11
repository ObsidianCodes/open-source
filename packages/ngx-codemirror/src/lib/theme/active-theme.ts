import { InjectionToken, signal, type Signal } from '@angular/core';
import type { Extension } from '@codemirror/state';

/** The two theme modes. Detecting the OS preference is the app's job: it calls the theme service. */
export type CodeMirrorTheme = 'light' | 'dark';

/**
 * Active theme for every editor below the providing injector.
 *
 * Core only declares it: `@obsidiancodes/ngx-codemirror-theme` provides it, through
 * `withThemeExtension()`. DI picks the nearest one, so each editor follows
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
 * CodeMirror theme extension per mode, e.g. `{ light: myLight, dark: oneDark }`.
 * Any CodeMirror theme works: it's the common `Extension` API every theme package exports.
 *
 * Core only declares it: `withThemeExtension()` in `@obsidiancodes/ngx-codemirror-theme` provides it.
 * The editor swaps in the active mode's extension; a missing mode means stock CodeMirror.
 */
export const CODEMIRROR_THEME_EXTENSIONS = new InjectionToken<
  Readonly<Partial<Record<CodeMirrorTheme, Extension>>>
>('CODEMIRROR_THEME_EXTENSIONS', { providedIn: 'root', factory: () => ({}) });
