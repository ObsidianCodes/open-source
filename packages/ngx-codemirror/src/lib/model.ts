// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

/**
 * Core editor config: plain values, no CodeMirror API. Features (lint, theme, i18n, ...)
 * are not here: each ships a `with*()` function, passed after this object.
 *
 * Every field is optional: unset = CodeMirror's default.
 *
 * TODO(api): root (shadow DOM)?
 */
export interface CodeMirrorConfig {
  /** Tab width in columns. CodeMirror default `4`. */
  readonly tabSize?: number;
  /**
   * The only line separator: splits and joins lines, so documents round-trip unchanged.
   * Default: any of `\n`, `\r\n`, `\r` splits, `\n` joins.
   */
  readonly lineSeparator?: string;
  /**
   * Several cursors / selection ranges. Default `false`.
   * Extra ranges are only visible with CodeMirror's `drawSelection()`.
   */
  readonly allowMultipleSelections?: boolean;
}
