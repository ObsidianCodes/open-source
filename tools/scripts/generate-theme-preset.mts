/*
 * Generates packages/ngx-codemirror-theme/presets/ngx-codemirror-preset.css from the token catalogue.
 * Workspace tooling, not part of the published lib. Run through Nx (cached, also runs before build):
 *   pnpm exec nx run ngx-codemirror-theme:generate-preset
 * Plain Node: token-specs.ts has no imports, and Node strips the types.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CODEMIRROR_SYNTAX_TOKENS,
  CODEMIRROR_THEME_TOKENS,
  codeMirrorTokenVariable,
} from '../../packages/ngx-codemirror-theme/src/lib/tokens/token-specs.ts';

const all: Record<string, { light: string; dark?: string }> = {
  ...CODEMIRROR_THEME_TOKENS,
  ...CODEMIRROR_SYNTAX_TOKENS,
};

const CSS_WIDE_KEYWORDS = new Set(['inherit', 'initial', 'unset', 'revert']);

const block = (selector: string, mode: 'light' | 'dark') =>
  `${selector} {\n${Object.entries(all)
    .map(([token, spec]) => {
      const value = mode === 'dark' ? (spec.dark ?? spec.light) : spec.light;
      const line = `${codeMirrorTokenVariable(token)}: ${value};`;
      // CSS-wide keywords mean "inherit the variable" inside a custom property, not the keyword.
      // The base theme already falls back to them, so leave these as documentation only.
      return CSS_WIDE_KEYWORDS.has(value) ? `  /* ${line} */` : `  ${line}`;
    })
    .join('\n')}\n}\n`;

const css = `/*
 * @obsidiancodes/ngx-codemirror-theme: plain CSS preset. GENERATED, do not edit:
 * pnpm exec nx run ngx-codemirror-theme:generate-preset
 *
 * Every theme token with its default value (CodeMirror's own; dark syntax from one-dark).
 * Import it as is, or copy it and change values. Token values set with withThemeTokens()
 * override these: light values sit on :root (inherited), and the dark block is wrapped in
 * :where() so it has zero specificity and never beats a token rule on the editor.
 */
${block(':root', 'light')}
${block(':where(.cm-editor[data-ngx-cm-theme="dark"])', 'dark')}`;

const out = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../packages/ngx-codemirror-theme/presets/ngx-codemirror-preset.css',
);
writeFileSync(out, css);
console.log(`wrote ${out}`);
