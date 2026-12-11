/**
 * Full `@codemirror/lint` surface on plain CodeMirror, JS as the example language.
 * Every option / API used at least once. The JS parser is a mock
 * (no `@codemirror/lang-javascript` in the workspace).
 *
 * Consumer side: see `route.ts`
 * (`provideCodeMirrorConfig(..., withLintConfig({...}))`).
 */
import { InjectionToken, Injectable, inject, signal } from '@angular/core';
import type { Extension } from '@codemirror/state';
import { EditorView, ViewPlugin, type ViewUpdate } from '@codemirror/view';
import {
  closeLintPanel,
  diagnosticCount,
  forEachDiagnostic,
  forceLinting,
  nextDiagnostic,
  openLintPanel,
  previousDiagnostic,
  setDiagnostics,
  setDiagnosticsEffect,
  type Action,
  type Diagnostic,
} from '@codemirror/lint';
import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';
import type {
  CodeMirrorLintPolicy,
  CodeMirrorLinter,
  CodeMirrorLinterFn,
} from '@obsidiancodes/ngx-codemirror-lint';

// ---------------------------------------------------------------------------
// Mock JS parser: stands in for acorn / ESLint / a TS language service.
// ---------------------------------------------------------------------------

interface MockJsIssue {
  readonly start: number;
  readonly end: number;
  readonly level: Diagnostic['severity'];
  readonly rule: string;
  readonly text: string;
}

const MOCK_RULES: { pattern: RegExp; level: Diagnostic['severity']; rule: string; text: string }[] = [
  { pattern: /\bvar\b/g, level: 'warning', rule: 'no-var', text: 'Use let or const.' },
  { pattern: /[^=!]==(?!=)/g, level: 'error', rule: 'eqeqeq', text: 'Use ===.' },
  { pattern: /console\.log/g, level: 'info', rule: 'no-console', text: 'Leftover console.log.' },
  { pattern: /\/\/ TODO/g, level: 'hint', rule: 'todo', text: 'TODO left in code.' },
];

function mockParseJs(code: string): MockJsIssue[] {
  return MOCK_RULES.flatMap(({ pattern, level, rule, text }) =>
    [...code.matchAll(pattern)].map((m) => {
      // eqeqeq pattern eats one leading char: skip it.
      const start = rule === 'eqeqeq' ? m.index + 1 : m.index;
      const end = m.index + m[0].length;
      return { start, end, level, rule, text };
    }),
  );
}

// ---------------------------------------------------------------------------
// Diagnostic + Action: every field.
// ---------------------------------------------------------------------------

/** Action: replace the flagged range with `insert`. */
function replaceWith(name: string, insert: string): Action {
  return {
    name,
    markClass: 'cm-lint-action-fix',
    apply: (view, from, to) => view.dispatch({ changes: { from, to, insert } }),
  };
}

const ignoreLine: Action = {
  name: 'Ignore',
  apply: (view, from) => {
    const line = view.state.doc.lineAt(from);
    view.dispatch({ changes: { from: line.from, insert: '// lint-ignore-next-line\n' } });
  },
};

const ACTIONS: Record<string, readonly Action[]> = {
  'no-var': [replaceWith('Use const', 'const'), ignoreLine],
  eqeqeq: [replaceWith('Use ===', '===')],
};

function toDiagnostic(issue: MockJsIssue): Diagnostic {
  return {
    from: issue.start,
    to: issue.end,
    severity: issue.level,
    message: issue.text,
    source: `mock-js(${issue.rule})`,
    markClass: `cm-lint-rule-${issue.rule}`,
    // Custom DOM for the message (tooltip + panel).
    renderMessage: () => {
      const el = document.createElement('span');
      const rule = document.createElement('b');
      rule.textContent = issue.rule;
      el.append(rule, `: ${issue.text}`);
      return el;
    },
    actions: ACTIONS[issue.rule] ?? [ignoreLine],
  };
}

// ---------------------------------------------------------------------------
// Page state: bridges the editor's view to the page (route-scoped).
// ---------------------------------------------------------------------------

export interface DiagnosticRow {
  readonly severity: Diagnostic['severity'];
  readonly message: string;
  readonly source?: string;
  /** Current position, mapped through edits. */
  readonly from: number;
  readonly to: number;
}

@Injectable({ providedIn: 'root' })
export class JsLintDemo {
  /** Mounted editor. The lib doesn't expose it, so a ViewPlugin hands it over. */
  readonly view = signal<EditorView | null>(null);
  readonly count = signal(0);
  readonly diagnostics = signal<readonly DiagnosticRow[]>([]);
  /** Strict: hints get squiggles too (the lint policy reads this). */
  readonly strict = signal(false);
  /** Last command run through a key map built with DI (`useCustomLintKeyMapFn` variant). */
  readonly lastCommand = signal<string | null>(null);

  // Runtime API ------------------------------------------------------------

  /** Push: diagnostics from outside (server, signal-forms errors). Enables lint if absent. */
  pushServerDiagnostic(): void {
    this.run((view) =>
      view.dispatch(
        setDiagnostics(view.state, [
          { from: 0, to: Math.min(3, view.state.doc.length), severity: 'warning', message: 'Pushed from backend.', source: 'server' },
        ]),
      ),
    );
  }

  /** Lint now instead of waiting `delay`. */
  forceLint(): void {
    this.run(forceLinting);
  }

  openPanel(): void { this.run(openLintPanel); }
  closePanel(): void { this.run(closeLintPanel); }
  next(): void { this.run(nextDiagnostic); }
  previous(): void { this.run(previousDiagnostic); }

  toggleStrict(): void {
    this.strict.update((s) => !s);
    // The marker filter runs on new diagnostics: re-lint now to apply.
    this.forceLint();
  }

  /** Read: count + list, from the current state. */
  refresh(view: EditorView): void {
    this.count.set(diagnosticCount(view.state));
    const rows: DiagnosticRow[] = [];
    // `d.from/to` = original positions, `from/to` = current.
    forEachDiagnostic(view.state, (d, from, to) =>
      rows.push({ severity: d.severity, message: d.message, source: d.source, from, to }),
    );
    this.diagnostics.set(rows);
  }

  private run(command: (view: EditorView) => unknown): void {
    const view = this.view();
    if (view) {
      command(view);
      view.focus();
    }
  }
}

// ---------------------------------------------------------------------------
// Linters: classes (`useLinters`, provided on the route) and functions (`useLintersFn`). See route.ts.
// Several can coexist in one editor, sync or async.
// ---------------------------------------------------------------------------

/** Sync: mock parser over the whole doc. */
@Injectable({ providedIn: 'root' })
export class JsSyntaxLinter implements CodeMirrorLinter {
  lint(view: EditorView): readonly Diagnostic[] {
    return mockParseJs(view.state.doc.toString()).map(toDiagnostic);
  }
}

/** Async, functional: stands in for a worker / backend type-checker. */
export const jsTypeCheckLinter: CodeMirrorLinterFn = () => ({
  async lint(view) {
    await new Promise((r) => setTimeout(r, 50));
    const doc = view.state.doc.toString();
    const i = doc.indexOf('undefinedThing');
    return i < 0
      ? []
      : [{ from: i, to: i + 14, severity: 'error', message: 'Cannot find name.', source: 'mock-tsc' }];
  },
});

// ---------------------------------------------------------------------------
// Policy as a class (`usePolicy` variant). Same behaviour as the functional one in route.ts.
// ---------------------------------------------------------------------------

@Injectable({ providedIn: 'root' })
export class JsLintPolicy implements CodeMirrorLintPolicy {
  private readonly demo = inject(JsLintDemo);

  needsRefresh(update: ViewUpdate): boolean {
    return update.focusChanged;
  }

  /** Hints get squiggles only in strict mode; empty ranges never. Uses `this`: the lib keeps it bound. */
  markerFilter = (diags: readonly Diagnostic[]): Diagnostic[] =>
    diags.filter((d) => d.to > d.from && (this.demo.strict() || d.severity !== 'hint'));

  tooltipFilter = (diags: readonly Diagnostic[]): Diagnostic[] => diags.filter((d) => d.severity !== 'info');
}

// ---------------------------------------------------------------------------
// Page-only extras (not lint config): hand the view to the page, track diagnostics, styles.
// ---------------------------------------------------------------------------

const LINT_DEMO_EXTENSIONS = new InjectionToken<Extension>('LINT_DEMO_EXTENSIONS');

/** Page-only feature: the bridge below, built with this level's `JsLintDemo`. */
export function withLintDemo(): CodeMirrorFeature<'lint-demo'> {
  return createCodeMirrorFeature('lint-demo', {
    providers: [{ provide: LINT_DEMO_EXTENSIONS, useFactory: () => lintDemoBridge(inject(JsLintDemo)) }],
    extensions: LINT_DEMO_EXTENSIONS,
  });
}

function lintDemoBridge(demo: JsLintDemo): Extension {
  return [
    ViewPlugin.define((view) => {
      demo.view.set(view);
      return { destroy: () => demo.view.set(null) };
    }),

    // Feeds count + list on doc edits and on new diagnostics.
    EditorView.updateListener.of((update) => {
      const changed =
        update.docChanged ||
        update.transactions.some((tr) => tr.effects.some((e) => e.is(setDiagnosticsEffect)));
      if (changed) demo.refresh(update.view);
    }),

    // Squiggle / panel / tooltip styling is plain theme CSS (classes from `markClass`).
    EditorView.theme({
      '.cm-lint-rule-no-var': { fontStyle: 'italic' },
      '.cm-lint-action-fix': { fontWeight: 'bold' },
    }),
  ];
}
