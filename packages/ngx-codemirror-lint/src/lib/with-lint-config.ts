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
  KeyMapFn: "keyMapFn",
} as const;

export type CodeMirrorLintFeatureKind = (typeof CodeMirrorLintFeatureKind)[keyof typeof CodeMirrorLintFeatureKind];

/** What a `use*()` function returns, passed to `withLintConfig()` after the config. */
export interface CodeMirrorLintFeature<Kind extends CodeMirrorLintFeatureKind = CodeMirrorLintFeatureKind> {
  readonly [LINT_FEATURE]: Kind;
  /** Internal: runs in `withLintConfig()`'s injection context. */
  readonly linters?: () => readonly CodeMirrorLinter[];
  /** Internal: runs in `withLintConfig()`'s injection context. */
  readonly policy?: () => CodeMirrorLintPolicy;
  /** Internal: runs in `withLintConfig()`'s injection context. Replaces `lintKeymap`; `false`: no lint keys. See `/commands`. */
  readonly keyMap?: () => false | readonly KeyBinding[];
}

/**
 * Internal: builds a lint feature. Exported (`ɵ`) only for this package's secondary entry points,
 * such as `@obsidiancodes/ngx-codemirror-lint/commands`. Not public API.
 */
export function ɵcreateLintFeature<const Kind extends CodeMirrorLintFeatureKind>(
  kind: Kind,
  parts: Omit<CodeMirrorLintFeature<Kind>, typeof LINT_FEATURE>,
): CodeMirrorLintFeature<Kind> {
  return { [LINT_FEATURE]: kind, ...parts };
}

/**
 * Class (or token) linters, like class-based resolvers: injected, never provided here.
 * Provide them yourself (`@Injectable({ providedIn: 'root' })` or route `providers`).
 * Combines with `useLintersFn()`.
 */
export function useLinters(
  ...linters: readonly ProviderToken<CodeMirrorLinter>[]
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.Linters> {
  return ɵcreateLintFeature(CodeMirrorLintFeatureKind.Linters, { linters: () => linters.map((token) => inject(token)) });
}

/** Functional linters, each run in an injection context. Combines with `useLinters()`. */
export function useLintersFn(
  ...linters: readonly CodeMirrorLinterFn[]
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.LintersFn> {
  return ɵcreateLintFeature(CodeMirrorLintFeatureKind.LintersFn, { linters: () => linters.map((create) => create()) });
}

/** Class (or token) policy: injected, never provided here, like `useLinters()`. Not with `usePolicyFn()`. */
export function usePolicy(
  policy: ProviderToken<CodeMirrorLintPolicy>,
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.Policy> {
  return ɵcreateLintFeature(CodeMirrorLintFeatureKind.Policy, { policy: () => inject(policy) });
}

/** Functional policy, run in an injection context. Not with `usePolicy()`. */
export function usePolicyFn(
  policy: CodeMirrorLintPolicyFn,
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.PolicyFn> {
  return ɵcreateLintFeature(CodeMirrorLintFeatureKind.PolicyFn, { policy });
}

type KindOf<Feature> = Feature extends CodeMirrorLintFeature<infer Kind> ? Kind : never;

/** Error type when both kinds of an exclusive pair are present. */
type Exclusive<Kinds, A, B, Message extends string> = A extends Kinds
  ? B extends Kinds
    ? { [K in Message]: never }
    : unknown
  : unknown;

/** Compile-time check of the exclusive pairs: one policy, one key map. */
type CheckLintFeatures<Features extends readonly CodeMirrorLintFeature[]> = Exclusive<
  KindOf<Features[number]>,
  typeof CodeMirrorLintFeatureKind.Policy,
  typeof CodeMirrorLintFeatureKind.PolicyFn,
  "withLintConfig: usePolicy() and usePolicyFn() cannot be combined"
> &
  Exclusive<
    KindOf<Features[number]>,
    typeof CodeMirrorLintFeatureKind.KeyMap,
    typeof CodeMirrorLintFeatureKind.KeyMapFn,
    "withLintConfig: useCustomLintKeyMap() and useCustomLintKeyMapFn() cannot be combined"
  >;

/** Runtime twin of `CheckLintFeatures`. */
const EXCLUSIVE_PAIRS = [
  [CodeMirrorLintFeatureKind.Policy, CodeMirrorLintFeatureKind.PolicyFn, "usePolicy() and usePolicyFn()"],
  [CodeMirrorLintFeatureKind.KeyMap, CodeMirrorLintFeatureKind.KeyMapFn, "useCustomLintKeyMap() and useCustomLintKeyMapFn()"],
] as const;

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
 * A lower level replaces the parent's lint. Each `use*()` at most once; exclusive pairs
 * (compile error): `usePolicy()` / `usePolicyFn()`, `useCustomLintKeyMap()` / `useCustomLintKeyMapFn()`.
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
            features.find((feature) => feature.keyMap)?.keyMap?.() ?? lintKeymap,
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
  for (const [a, b, names] of EXCLUSIVE_PAIRS) {
    if (kinds.has(a) && kinds.has(b)) {
      throw new Error(`withLintConfig: ${names} cannot be combined.`);
    }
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
