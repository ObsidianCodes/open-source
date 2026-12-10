import { CODEMIRROR_SYNTAX_TOKENS, CODEMIRROR_THEME_TOKENS } from './token-specs';

/** A CSS custom property name, e.g. `'--color-zinc-900'`. Raw values (`'#abc'`) don't compile, by design. */
export type CssVariableName = `--${string}`;

/** Tokens the theme styles directly (editor, gutters, panels, search, lint, autocomplete, diff). */
export type CodeMirrorUiTokenName = keyof typeof CODEMIRROR_THEME_TOKENS;

/** Syntax colour tokens. */
export type CodeMirrorSyntaxTokenName = keyof typeof CODEMIRROR_SYNTAX_TOKENS;

export type CodeMirrorThemeTokenName = CodeMirrorUiTokenName | CodeMirrorSyntaxTokenName;

/** Per-language syntax overrides, keyed by language name (matches `data-ngx-cm-language`). */
export type CodeMirrorLanguageTokens = Readonly<
  Record<string, Partial<Record<CodeMirrorSyntaxTokenName, CssVariableName>>>
>;

/** One theme's token values: any subset of tokens, each pointing at a CSS variable of yours. */
export type CodeMirrorThemeTokenValues = Partial<
  Record<CodeMirrorThemeTokenName, CssVariableName>
> & {
  readonly languages?: CodeMirrorLanguageTokens;
};

/**
 * Token values per theme. All partial.
 * Resolution per token: active theme + language → active theme → default + language → default → built-in.
 */
export interface CodeMirrorThemeTokens {
  readonly default?: CodeMirrorThemeTokenValues;
  readonly light?: CodeMirrorThemeTokenValues;
  readonly dark?: CodeMirrorThemeTokenValues;
}
