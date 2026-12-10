import type { Diagnostic, LintSource } from '@codemirror/lint';
import { EditorView } from '@codemirror/view';

/** Demo theme: bordered box with a fixed height so the lint gutter has room. */
export const demoTheme = EditorView.theme({
  '&': { height: '320px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '14px' },
  '&.cm-focused': { outline: '2px solid #4c8bf5' },
  '.cm-scroller': { fontFamily: 'ui-monospace, monospace' },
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
