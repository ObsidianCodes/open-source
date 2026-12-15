import { InjectionToken } from '@angular/core';
import { linter, type Diagnostic } from '@codemirror/lint';
import type { Extension } from '@codemirror/state';
import type { EditorView } from '@codemirror/view';

/** Demo rules: `debugger` (error), `var` (warning), `TODO` (info). Two of them with a fix. */
function demoRules(view: EditorView): Diagnostic[] {
  const text = view.state.doc.toString();
  const found: Diagnostic[] = [];
  for (const match of text.matchAll(/\bdebugger;?|\bvar\b|\bTODO\b/g)) {
    const from = match.index;
    const to = from + match[0].length;
    if (match[0].startsWith('debugger')) {
      found.push({
        from,
        to,
        severity: 'error',
        source: 'demo',
        message: 'No debugger statements.',
        actions: [
          { name: 'Remove', apply: (v, f, t) => v.dispatch({ changes: { from: f, to: t } }) },
        ],
      });
    } else if (match[0] === 'var') {
      found.push({
        from,
        to,
        severity: 'warning',
        source: 'demo',
        message: 'Use let or const instead of var.',
        actions: [
          {
            name: 'Use let',
            apply: (v, f, t) => v.dispatch({ changes: { from: f, to: t, insert: 'let' } }),
          },
        ],
      });
    } else {
      found.push({ from, to, severity: 'info', source: 'demo', message: 'Leftover TODO.' });
    }
  }
  return found;
}

/**
 * The demo linter, as a token: a level below can replace it (`useValue: []` removes it).
 * A real one would `inject()` its rules here.
 */
export const DEMO_LINT = new InjectionToken<Extension>('DEMO_LINT', {
  factory: () => linter(demoRules, { delay: 300 }),
});

export const LINT_SAMPLE = `// Sample
function greet(name) {
  var message = 'Hello, ' + name;
  // TODO: localise
  debugger;
  return message;
}
`;
