import {
  CODEMIRROR_LANGUAGE_ATTRIBUTE,
  CODEMIRROR_THEME_ATTRIBUTE,
  type CodeMirrorTheme,
} from '@obsidiancodes/ngx-codemirror';
import { CODEMIRROR_THEME_TOKENS, codeMirrorTokenVariable } from '../tokens/token-specs';
import type { CodeMirrorThemeTokenValues, CodeMirrorThemeTokens } from '../tokens/tokens';

/** `EditorView.theme()` input: selector → declarations. Kept as plain data so it can be tested. */
export type ThemeSpec = Record<string, Record<string, string>>;

const themeSelector = (theme: CodeMirrorTheme) => `[${CODEMIRROR_THEME_ATTRIBUTE}="${theme}"]`;
const languageSelector = (language: string) => `[${CODEMIRROR_LANGUAGE_ATTRIBUTE}="${language}"]`;

/** `'& .cm-gutters'` → `'&[data-ngx-cm-theme="dark"] .cm-gutters'`. */
function scopeToTheme(selector: string, theme: CodeMirrorTheme): string {
  return selector.replace(/^&/, `&${themeSelector(theme)}`);
}

function addDeclaration(spec: ThemeSpec, selector: string, property: string, value: string): void {
  (spec[selector] ??= {})[property] = value;
}

/**
 * The fixed base theme: every CodeMirror colour reads its `--ngx-cm-*` variable, falling back
 * to CodeMirror's own value. Same selector shapes as CodeMirror's base theme; regular themes are
 * mounted after it, so ties go to us. Dark fallbacks sit behind `[data-ngx-cm-theme="dark"]`.
 */
export function buildBaseThemeSpec(): ThemeSpec {
  const spec: ThemeSpec = {};
  for (const [token, { rules, light, ...rest }] of Object.entries(CODEMIRROR_THEME_TOKENS)) {
    const dark = 'dark' in rest ? rest.dark : undefined;
    const variable = codeMirrorTokenVariable(token);
    for (const [selector, property, template = (v: string) => v] of rules) {
      addDeclaration(spec, selector, property, template(`var(${variable}, ${light})`));
      if (dark !== undefined && dark !== light) {
        addDeclaration(
          spec,
          scopeToTheme(selector, 'dark'),
          property,
          template(`var(${variable}, ${dark})`),
        );
      }
    }
  }
  return spec;
}

/** `{ guttersBackground: '--x' }` → `{ '--ngx-cm-gutters-background': 'var(--x)' }`. */
function declarations(values: CodeMirrorThemeTokenValues | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [token, variable] of Object.entries(values ?? {})) {
    if (token === 'languages' || typeof variable !== 'string') continue;
    result[codeMirrorTokenVariable(token)] = `var(${variable})`;
  }
  return result;
}

function assertLanguageName(language: string): void {
  if (!/^[\w-]+$/.test(language)) {
    throw new Error(
      `provideCodeMirrorTheme: invalid language key "${language}". Use letters, digits, "_" or "-".`,
    );
  }
}

/**
 * The user's token values as CSS variables on the editor. Rule order + specificity give:
 * active theme + language → active theme → default + language → default.
 * (Built-in values come last, as `var()` fallbacks in the base theme.)
 */
export function buildTokensThemeSpec(tokens: CodeMirrorThemeTokens | null): ThemeSpec {
  const spec: ThemeSpec = {};
  if (!tokens) return spec;
  const put = (selector: string, decls: Record<string, string>) => {
    if (Object.keys(decls).length) spec[selector] = { ...spec[selector], ...decls };
  };

  // Specificity: & (1) < &[lang] (2) = &[theme] (2, emitted later, wins the tie) < &[theme][lang] (3).
  put('&', declarations(tokens.default));
  for (const [language, values] of Object.entries(tokens.default?.languages ?? {})) {
    assertLanguageName(language);
    put(`&${languageSelector(language)}`, declarations(values));
  }
  for (const theme of ['light', 'dark'] as const) {
    put(`&${themeSelector(theme)}`, declarations(tokens[theme]));
  }
  for (const theme of ['light', 'dark'] as const) {
    for (const [language, values] of Object.entries(tokens[theme]?.languages ?? {})) {
      assertLanguageName(language);
      put(`&${themeSelector(theme)}${languageSelector(language)}`, declarations(values));
    }
  }
  return spec;
}
