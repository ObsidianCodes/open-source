import type { Diagnostic, LintSource } from '@codemirror/lint';
import { EditorView } from '@codemirror/view';

/** Demo layout: bordered box with a fixed height so the lint gutter has room. Same in both modes. */
export const demoLayout = EditorView.theme({
  '&': { height: '320px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' },
  '.cm-scroller': { fontFamily: 'var(--demo-mono)' },
});

/**
 * Demo light theme: a plain CodeMirror theme that reads CSS variables from styles.css.
 * This is how a Tailwind / design-system app themes CodeMirror (e.g. var(--color-zinc-50)).
 * Dark mode uses a third-party theme (oneDark), see app.config.ts.
 */
export const demoLight = EditorView.theme({
  '&': { backgroundColor: 'var(--demo-surface)' },
  '.cm-gutters': { backgroundColor: 'var(--demo-gutter)', color: 'var(--demo-gutter-text)' },
  '.cm-activeLine': { backgroundColor: 'var(--demo-active-line)' },
});

const RULES: { pattern: RegExp; severity: Diagnostic['severity']; message: string }[] = [
  { pattern: /\bdebugger\b/g, severity: 'error', message: 'Remove `debugger` before shipping.' },
  { pattern: /\bvar\b/g, severity: 'warning', message: 'Use `let` or `const` instead of `var`.' },
  { pattern: /\bTODO\b/g, severity: 'info', message: 'Open TODO.' },
];

/** Toy lint source: regex rules over the whole doc. Real apps plug a language service here. */
export const demoLintSource: LintSource = (view) => {
  const text = view.state.doc.toString();
  return RULES.flatMap(({ pattern, severity, message }) =>
    [...text.matchAll(pattern)].map((m) => ({
      from: m.index,
      to: m.index + m[0].length,
      severity,
      message,
    })),
  );
};
