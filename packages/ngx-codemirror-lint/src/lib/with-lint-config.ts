import { InjectionToken, inject, type ProviderToken } from "@angular/core";
import type { EditorState, Extension, Transaction } from "@codemirror/state";
import { keymap, type EditorView, type KeyBinding, type ViewUpdate } from "@codemirror/view";
import { lintGutter, lintKeymap, linter, type Diagnostic } from "@codemirror/lint";
import { createCodeMirrorFeature, type CodeMirrorFeature } from "@obsidiancodes/ngx-codemirror";

// ---------------------------------------------------------------------------
// Linters and policy
// ---------------------------------------------------------------------------

/** A diagnostic source. Sync or async: language service, worker, backend. */
export interface CodeMirrorLinter {
  lint(view: EditorView): readonly Diagnostic[] | Promise<readonly Diagnostic[]>;
}

/**
 * Functional linter, like `ResolveFn`: runs in an injection context, once per providing level,
 * so it may `inject()`. Returns the linter.
 */
export type CodeMirrorLinterFn = () => CodeMirrorLinter;

/** Keeps the diagnostics to show. */
export type CodeMirrorDiagnosticFilter = (diagnostics: readonly Diagnostic[], state: EditorState) => Diagnostic[];

/**
 * Lint behaviour: callbacks CodeMirror calls later, outside any injection context.
 * Editor-wide: each applies to the diagnostics of every linter together. Every member is optional.
 */
export interface CodeMirrorLintPolicy {
  /** Re-lint on this update too (doc changes always re-lint). Re-runs every linter. */
  needsRefresh?(update: ViewUpdate): boolean;
  /** Diagnostics that get squiggles in the content. */
  markerFilter?: CodeMirrorDiagnosticFilter;
  /** Diagnostics shown in the hover tooltip. Empty: no tooltip. */
  tooltipFilter?: CodeMirrorDiagnosticFilter;
  /** Hide the hover tooltip on this transaction. `null`: default (the line changed). */
  hideOn?(tr: Transaction, from: number, to: number): boolean | null;
  /** Diagnostics that get a gutter marker. */
  gutterMarkerFilter?: CodeMirrorDiagnosticFilter;
  /** Diagnostics shown in the gutter tooltip. */
  gutterTooltipFilter?: CodeMirrorDiagnosticFilter;
}

/**
 * Functional policy, like `ResolveFn`: runs in an injection context, once per providing level,
 * so it may `inject()` what its callbacks need later. Returns the policy.
 */
export type CodeMirrorLintPolicyFn = () => CodeMirrorLintPolicy;

// ---------------------------------------------------------------------------
// use*() features of withLintConfig()
// ---------------------------------------------------------------------------

/** Brand of a lint feature. Its value is the feature's kind. */
const LINT_FEATURE = Symbol("CODEMIRROR_LINT_FEATURE");

/** Kinds of `use*()` lint features. A const object, not an `enum`: erasable syntax only. */
export const CodeMirrorLintFeatureKind = {
  Linters: "linters",
  LintersFn: "lintersFn",
  Policy: "policy",
  PolicyFn: "policyFn",
  KeyMap: "keyMap",
} as const;

export type CodeMirrorLintFeatureKind = (typeof CodeMirrorLintFeatureKind)[keyof typeof CodeMirrorLintFeatureKind];

/** What a `use*()` function returns, passed to `withLintConfig()` after the config. */
export interface CodeMirrorLintFeature<Kind extends CodeMirrorLintFeatureKind = CodeMirrorLintFeatureKind> {
  readonly [LINT_FEATURE]: Kind;
  /** Internal: runs in `withLintConfig()`'s injection context. */
  readonly linters?: () => readonly CodeMirrorLinter[];
  /** Internal: runs in `withLintConfig()`'s injection context. */
  readonly policy?: () => CodeMirrorLintPolicy;
  /** Internal: replaces the default `lintKeymap`. `false`: no lint keys. */
  readonly keyMap?: false | readonly KeyBinding[];
}

/**
 * Class (or token) linters, like class-based resolvers: injected, never provided here.
 * Provide them yourself (`@Injectable({ providedIn: 'root' })` or route `providers`).
 * Combines with `useLintersFn()`.
 */
export function useLinters(
  ...linters: readonly ProviderToken<CodeMirrorLinter>[]
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.Linters> {
  return { [LINT_FEATURE]: CodeMirrorLintFeatureKind.Linters, linters: () => linters.map((token) => inject(token)) };
}

/** Functional linters, each run in an injection context. Combines with `useLinters()`. */
export function useLintersFn(
  ...linters: readonly CodeMirrorLinterFn[]
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.LintersFn> {
  return { [LINT_FEATURE]: CodeMirrorLintFeatureKind.LintersFn, linters: () => linters.map((create) => create()) };
}

/** Class (or token) policy: injected, never provided here, like `useLinters()`. Not with `usePolicyFn()`. */
export function usePolicy(
  policy: ProviderToken<CodeMirrorLintPolicy>,
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.Policy> {
  return { [LINT_FEATURE]: CodeMirrorLintFeatureKind.Policy, policy: () => inject(policy) };
}

/** Functional policy, run in an injection context. Not with `usePolicy()`. */
export function usePolicyFn(
  policy: CodeMirrorLintPolicyFn,
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.PolicyFn> {
  return { [LINT_FEATURE]: CodeMirrorLintFeatureKind.PolicyFn, policy };
}

/**
 * Replaces the lint key bindings. Not declared: CodeMirror's `lintKeymap` (Mod-Shift-m panel, F8 next).
 * `false`: no lint keys. An array: these bindings only (spread `lintKeymap` to keep the defaults).
 */
export function useCustomLintKeyMap(
  keyMap: false | readonly KeyBinding[],
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.KeyMap> {
  return { [LINT_FEATURE]: CodeMirrorLintFeatureKind.KeyMap, keyMap };
}

type KindOf<Feature> = Feature extends CodeMirrorLintFeature<infer Kind> ? Kind : never;

/** Compile-time check: `usePolicy()` and `usePolicyFn()` are exclusive. */
type CheckLintFeatures<Features extends readonly CodeMirrorLintFeature[]> =
  typeof CodeMirrorLintFeatureKind.Policy extends KindOf<Features[number]>
    ? typeof CodeMirrorLintFeatureKind.PolicyFn extends KindOf<Features[number]>
      ? { "withLintConfig: usePolicy() and usePolicyFn() cannot be combined": never }
      : unknown
    : unknown;

// ---------------------------------------------------------------------------
// withLintConfig()
// ---------------------------------------------------------------------------

/** Lint config: values only. Applies editor-wide, to every linter. Linters and policy: `use*()`. */
export interface CodeMirrorLintConfig {
  /** Milliseconds after a change before linting. CodeMirror default `750`. */
  readonly delay?: number;
  /** Open the panel when diagnostics appear, close it when they're gone. Default `false`. */
  readonly autoPanel?: boolean;
  /** Gutter markers. Default `true`. Its filters live in the policy. */
  readonly gutter?: boolean;
  /** Milliseconds before the gutter marker tooltip shows. CodeMirror default `300`. */
  readonly gutterHoverTime?: number;
}

const LINT_EXTENSIONS = new InjectionToken<Extension>("CODEMIRROR_LINT_EXTENSIONS");

/**
 * Lint for every editor below this injector. Pass it to `provideCodeMirrorConfig()`.
 * A lower level replaces the parent's lint. Each `use*()` at most once;
 * `usePolicy()` and `usePolicyFn()` are exclusive (compile error).
 *
 * @example
 * ```ts
 * provideCodeMirrorConfig(
 *   {},
 *   withLintConfig(
 *     { delay: 300, autoPanel: true },
 *     useLinters(JsLinter),
 *     useLintersFn(typeCheckLinter),
 *     usePolicyFn(lintPolicy),
 *   ),
 * )
 * ```
 */
export function withLintConfig<const Features extends readonly CodeMirrorLintFeature[]>(
  config: CodeMirrorLintConfig = {},
  ...features: Features & CheckLintFeatures<Features>
): CodeMirrorFeature<"lint"> {
  if (typeof ngDevMode === "undefined" || ngDevMode) {
    assertLintFeatures(features);
  }
  return createCodeMirrorFeature("lint", {
    providers: [
      {
        provide: LINT_EXTENSIONS,
        // Injection context: every use*() resolves here.
        useFactory: () =>
          lintExtensions(
            config,
            features.flatMap((feature) => feature.linters?.() ?? []),
            features.find((feature) => feature.policy)?.policy?.() ?? {},
            features.find((feature) => feature.keyMap !== undefined)?.keyMap ?? lintKeymap,
          ),
      },
    ],
    extensions: LINT_EXTENSIONS,
  });
}

/** Runtime twin of `CheckLintFeatures`, plus: each `use*()` at most once. */
function assertLintFeatures(features: readonly CodeMirrorLintFeature[]): void {
  const kinds = new Set<CodeMirrorLintFeatureKind>();
  for (const feature of features) {
    const kind = feature[LINT_FEATURE];
    if (kinds.has(kind)) {
      throw new Error(`withLintConfig: "${kind}" passed more than once.`);
    }
    kinds.add(kind);
  }
  if (kinds.has(CodeMirrorLintFeatureKind.Policy) && kinds.has(CodeMirrorLintFeatureKind.PolicyFn)) {
    throw new Error("withLintConfig: usePolicy() and usePolicyFn() cannot be combined.");
  }
}

function lintExtensions(
  { delay, autoPanel, gutter = true, gutterHoverTime }: CodeMirrorLintConfig,
  linters: readonly CodeMirrorLinter[],
  policy: CodeMirrorLintPolicy,
  keyMap: false | readonly KeyBinding[],
): Extension {
  // Arrows keep `this` for policies written as classes.
  return [
    // Editor-wide options: set once, linters go without.
    linter(null, {
      delay,
      autoPanel,
      needsRefresh: policy.needsRefresh && ((update) => policy.needsRefresh!(update)),
      markerFilter: policy.markerFilter && ((d, s) => policy.markerFilter!(d, s)),
      tooltipFilter: policy.tooltipFilter && ((d, s) => policy.tooltipFilter!(d, s)),
      hideOn: policy.hideOn && ((tr, from, to) => policy.hideOn!(tr, from, to)),
    }),
    linters.map((source) => linter((view) => source.lint(view))),
    !gutter
      ? []
      : lintGutter({
          hoverTime: gutterHoverTime,
          markerFilter: policy.gutterMarkerFilter && ((d, s) => policy.gutterMarkerFilter!(d, s)),
          tooltipFilter: policy.gutterTooltipFilter && ((d, s) => policy.gutterTooltipFilter!(d, s)),
        }),
    keyMap === false ? [] : keymap.of(keyMap),
  ];
}
