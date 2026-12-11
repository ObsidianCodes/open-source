import { inject } from "@angular/core";
import type { Routes } from "@angular/router";
import { lintKeymap, nextDiagnostic, previousDiagnostic } from "@codemirror/lint";
import { provideCodeMirrorConfig } from "@obsidiancodes/ngx-codemirror";
import {
  type CodeMirrorLintPolicyFn,
  useLinters,
  useLintersFn,
  usePolicy,
  usePolicyFn,
  withLintConfig,
} from "@obsidiancodes/ngx-codemirror-lint";
import { useCustomLintKeyMap, useCustomLintKeyMapFn } from "@obsidiancodes/ngx-codemirror-lint/commands";
import { EditorLinterPage } from "./editor-linter-page";
import { JsLintDemo, JsLintPolicy, JsSyntaxLinter, jsTypeCheckLinter, withLintDemo } from "./js-lint";

/** Functional policy, shared by the `full` and `functions` variants. */
const linterPolicy: CodeMirrorLintPolicyFn = () => {
  const demo = inject(JsLintDemo);
  return {
    needsRefresh: (update) => update.focusChanged,
    // Hints get squiggles only in strict mode; empty ranges never.
    markerFilter: (diags) => diags.filter((d) => d.to > d.from && (demo.strict() || d.severity !== "hint")),
    tooltipFilter: (diags) => diags.filter((d) => d.severity !== "info"),
    hideOn: (tr, from, to) => (tr.changes.touchesRange(from, to) ? true : null),
    gutterMarkerFilter: (diags) => diags.filter((d) => d.severity === "error" || d.severity === "warning"),
    gutterTooltipFilter: (diags) => [...diags],
  };
};

/**
 * One route per lint config variant, all on the same page. Written out in full on purpose:
 * each route reads as a complete, real-world setup.
 */
export default [
  { path: "", pathMatch: "full", redirectTo: "full" },

  // Every option: values, a class and a functional linter, a functional policy, a custom key map.
  {
    path: "full",
    title: "Editor linter: Full",
    data: {
      description:
        "Every option: values, a class linter and a functional linter, a functional policy, a custom key map (default keys + Shift-F8).",
    },
    component: EditorLinterPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2, lineSeparator: "\n", allowMultipleSelections: true },
        withLintConfig(
          { delay: 300, autoPanel: true, gutterHoverTime: 200 },
          useLinters(JsSyntaxLinter),
          useLintersFn(jsTypeCheckLinter),
          usePolicyFn(linterPolicy),
          useCustomLintKeyMap([...lintKeymap, { key: "Shift-F8", run: previousDiagnostic }]),
        ),
        withLintDemo(),
      ),
    ],
  },

  // CodeMirror defaults: one linter, nothing else.
  {
    path: "defaults",
    title: "Editor linter: Defaults",
    data: {
      description:
        "withLintConfig({}, useLinters(JsSyntaxLinter)). CodeMirror defaults: 750ms delay, gutter on, default keys (Mod-Shift-m, F8), no policy. Hints squiggle; strict does nothing.",
    },
    component: EditorLinterPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2, lineSeparator: "\n", allowMultipleSelections: true },
        withLintConfig({}, useLinters(JsSyntaxLinter)),
        withLintDemo(),
      ),
    ],
  },

  // Class-based only: linter and policy are injectable classes.
  {
    path: "classes",
    title: "Editor linter: Classes",
    data: {
      description:
        "Class-based only: useLinters(JsSyntaxLinter) + usePolicy(JsLintPolicy). Strict works through the injected policy class.",
    },
    component: EditorLinterPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2, lineSeparator: "\n", allowMultipleSelections: true },
        withLintConfig({ delay: 300 }, useLinters(JsSyntaxLinter), usePolicy(JsLintPolicy)),
        withLintDemo(),
      ),
    ],
  },

  // Function-based only: linters, policy and key map are functions run in an injection context.
  {
    path: "functions",
    title: "Editor linter: Functions",
    data: {
      description:
        "Function-based only: useLintersFn(() => inject(JsSyntaxLinter), jsTypeCheckLinter) + usePolicyFn + useCustomLintKeyMapFn. F8 / Shift-F8 record the last command through DI.",
    },
    component: EditorLinterPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2, lineSeparator: "\n", allowMultipleSelections: true },
        withLintConfig(
          { delay: 300 },
          useLintersFn(() => inject(JsSyntaxLinter), jsTypeCheckLinter),
          usePolicyFn(linterPolicy),
          // Commands capture page state through DI; CodeMirror runs them later.
          useCustomLintKeyMapFn(() => {
            const demo = inject(JsLintDemo);
            return [
              { key: "F8", run: (view) => (demo.lastCommand.set("next (F8)"), nextDiagnostic(view)) },
              {
                key: "Shift-F8",
                run: (view) => (demo.lastCommand.set("previous (Shift-F8)"), previousDiagnostic(view)),
              },
            ];
          }),
        ),
        withLintDemo(),
      ),
    ],
  },

  // No gutter, no lint keys, slow delay.
  {
    path: "bare",
    title: "Editor linter: Bare",
    data: {
      description:
        "gutter: false and useCustomLintKeyMap(false): no gutter, no lint keys (use the buttons). Slow 1500ms delay.",
    },
    component: EditorLinterPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2, lineSeparator: "\n", allowMultipleSelections: true },
        withLintConfig({ delay: 1500, gutter: false }, useLinters(JsSyntaxLinter), useCustomLintKeyMap(false)),
        withLintDemo(),
      ),
    ],
  },

  // No linters: only pushed diagnostics show.
  {
    path: "push-only",
    title: "Editor linter: Push only",
    data: {
      description:
        'withLintConfig() with no linters: nothing lints on idle. Only "Push server diagnostic" shows anything.',
    },
    component: EditorLinterPage,
    providers: [
      provideCodeMirrorConfig(
        { tabSize: 2, lineSeparator: "\n", allowMultipleSelections: true },
        withLintConfig(),
        withLintDemo(),
      ),
    ],
  },
] satisfies Routes;
