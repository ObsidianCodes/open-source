import { InjectionToken, signal, type Signal } from '@angular/core';
import type { Extension } from '@codemirror/state';

/** Editor values from `@codemirror/state`. Unset: CodeMirror's default. */
export interface CodeMirrorConfig {
  /** Width of a tab, in spaces. */
  readonly tabSize?: number;
  /** The only line separator. Unset: any is read, `\n` is written. */
  readonly lineSeparator?: string;
  /** Several cursors. Needs `drawSelection()` to be visible. */
  readonly allowMultipleSelections?: boolean;
}

/**
 * An item of `withExtensions()`: a CodeMirror extension, or a token that holds one (or a signal of one).
 * A token can inject services, and a level below can provide it again to replace the extension.
 */
export type CodeMirrorExtensionItem =
  | Extension
  | InjectionToken<Extension>
  | InjectionToken<Signal<Extension>>;

/** Extension per theme mode. Unset: CodeMirror's own look. */
export interface CodeMirrorTheme {
  readonly light?: Extension;
  readonly dark?: Extension;
}

export type CodeMirrorThemeMode = 'light' | 'dark';

/**
 * The active theme mode. The app owns it: provide its signal, and every editor below follows.
 *
 * @example
 * ```ts
 * { provide: CODE_MIRROR_THEME_MODE, useFactory: () => inject(AppTheme).mode }
 * ```
 */
export const CODE_MIRROR_THEME_MODE = new InjectionToken<Signal<CodeMirrorThemeMode>>(
  'CODE_MIRROR_THEME_MODE',
  {
    factory: () => signal<CodeMirrorThemeMode>('light').asReadonly(),
  },
);

/** This level's values over its parents'. */
export const CONFIG = new InjectionToken<CodeMirrorConfig>('CODE_MIRROR_CONFIG');
/** This level's items, then its parents'. */
export const EXTENSION_ITEMS = new InjectionToken<readonly CodeMirrorExtensionItem[]>(
  'CODE_MIRROR_EXTENSION_ITEMS',
);
export const THEME = new InjectionToken<CodeMirrorTheme>('CODE_MIRROR_THEME');
