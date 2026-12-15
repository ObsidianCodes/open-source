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
