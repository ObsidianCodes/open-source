import { InjectionToken, signal, type Signal } from "@angular/core";
import type { Extension } from "@codemirror/state";

/* Theme contract: declared here, provided by `@obsidiancodes/ngx-codemirror-theme`. */

/** The two theme modes. Detecting the OS preference is the app's job. */
export type CodeMirrorTheme = "light" | "dark";

/** Active mode plus the CodeMirror theme per mode. The editor follows `active` and swaps `extensions`. */
export interface CodeMirrorThemeState {
  readonly active: Signal<CodeMirrorTheme>;
  /** A missing mode means stock CodeMirror. */
  readonly extensions: Readonly<Partial<Record<CodeMirrorTheme, Extension>>>;
}

/**
 * Theme for every editor below the providing injector. Provided by `withThemeExtension()`;
 * DI picks the nearest one. Default: constant `'light'`, no theme extensions (stock CodeMirror).
 */
export const CODEMIRROR_THEME = new InjectionToken<CodeMirrorThemeState>("CODEMIRROR_THEME", {
  providedIn: "root",
  factory: () => ({ active: signal<CodeMirrorTheme>("light").asReadonly(), extensions: {} }),
});
