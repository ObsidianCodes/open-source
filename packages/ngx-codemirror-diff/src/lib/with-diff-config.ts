import { InjectionToken, type InputSignal, type OutputEmitterRef, type Type } from '@angular/core';
import type { MergeConfig, unifiedMergeView } from '@codemirror/merge';
import type { KeyBinding } from '@codemirror/view';
import { createCodeMirrorFeature, type CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';

// Type-only imports of `@codemirror/*`: this entry point pulls in no merge code.

// ---------------------------------------------------------------------------
// CodeMirror's types: derived, never copied, so a `@codemirror/merge` change breaks the build here.
// ---------------------------------------------------------------------------

/** `unifiedMergeView()`'s config. `@codemirror/merge` doesn't export its type. */
type UnifiedMergeConfig = Parameters<typeof unifiedMergeView>[0];

/** CodeMirror's `mergeControls` function form. Internal (`ɵ`): for `/unified`. Not public API. */
export type ɵMergeControlsRenderer = Exclude<UnifiedMergeConfig['mergeControls'], boolean | undefined>;

/** Which merge control: CodeMirror's `mergeControls` first argument (`'accept' | 'reject'`). */
export type CodeMirrorMergeControlType = Parameters<ɵMergeControlsRenderer>[0];

/** CodeMirror's handler for one control: its `mergeControls` second argument. Internal (`ɵ`): for `/unified`. */
export type ɵMergeControlAction = Parameters<ɵMergeControlsRenderer>[1];

/** The event a merge control passes to CodeMirror's handler (`MouseEvent`). */
export type CodeMirrorMergeControlEvent = Parameters<ɵMergeControlAction>[0];

// ---------------------------------------------------------------------------
// Config values
// ---------------------------------------------------------------------------

/**
 * Diff config: values only. Defaults for every diff below the injector; each editor may
 * override them (`ngxUnifiedDiffOptions`). Unset: CodeMirror's default.
 * Behavior (control component, key map): `use*()` features.
 */
export interface CodeMirrorDiffConfig {
  /** Diff algorithm options. CodeMirror default `{ scanLimit: 500 }`. */
  readonly diffConfig?: MergeConfig['diffConfig'];
  /** Mark inserted and deleted text inside changed chunks. CodeMirror default `true`. */
  readonly highlightChanges?: MergeConfig['highlightChanges'];
  /** Gutter marker next to changed lines. CodeMirror default `true`. */
  readonly gutter?: MergeConfig['gutter'];
  /**
   * Collapse long unchanged stretches. `margin`: lines kept around a change (default 3).
   * `minSize`: fewest lines worth collapsing (default 4). Unset: nothing collapses.
   */
  readonly collapseUnchanged?: MergeConfig['collapseUnchanged'];

  // Split only.

  /** Which editor comes first: `'a-b'` (original left, in a left-to-right page) or `'b-a'`. CodeMirror default `'a-b'`. */
  readonly orientation?: MergeConfig['orientation'];
  /** Revert arrows between the editors: `'a-to-b'` copies the original's chunk over, `'b-to-a'` the other way. Default: none. */
  readonly revertControls?: MergeConfig['revertControls'];

  // Unified only.

  /**
   * Accept/reject buttons on each chunk. CodeMirror default `true`. Values only: CodeMirror's
   * function form is `useDiffMergeControls()` (your own component).
   */
  readonly mergeControls?: Extract<UnifiedMergeConfig['mergeControls'], boolean>;
  /** Changes that look inline are shown inline, not as deleted/inserted lines. CodeMirror default `false`. */
  readonly allowInlineDiffs?: UnifiedMergeConfig['allowInlineDiffs'];
  /** Syntax-highlight deleted chunks with the editor's language. CodeMirror default `true`. */
  readonly syntaxHighlightDeletions?: UnifiedMergeConfig['syntaxHighlightDeletions'];
  /** Deleted chunks longer than this (characters) are not highlighted. CodeMirror default `3000`. */
  readonly syntaxHighlightDeletionsMaxLength?: UnifiedMergeConfig['syntaxHighlightDeletionsMaxLength'];
  /** Most lines rendered for one deleted chunk. CodeMirror default `2000`. */
  readonly deletedChunkMaxLines?: UnifiedMergeConfig['deletedChunkMaxLines'];
}

/**
 * A component rendered as one accept or reject control, in each changed chunk.
 * Angular creates it: DI, template, styles and change detection as usual.
 *
 * - `type` (input): which control this instance is.
 * - `triggered` (output): emit it to accept / reject this chunk. Emit on `mousedown`
 *   (a click would first move the editor's selection); the diff runs CodeMirror's handler.
 *
 * Injected from the editor's element: it can inject `NgxUnifiedDiff` (chunk count) or what's provided around the editor.
 *
 * Styling: `@codemirror/merge` styles every button in a deleted chunk (`.ͼ1 .cm-deletedChunk button`:
 * no border, white text), yours included. Scope your rules above that, e.g. `:host .my-button`.
 * Dark theme: the editor has `data-ngx-cm-theme="dark"`, so `:host-context([data-ngx-cm-theme='dark'])`.
 *
 * @example
 * ```ts
 * @Component({
 *   selector: 'app-merge-button',
 *   template: `<button type="button" (mousedown)="triggered.emit($event)">{{ type() === 'accept' ? 'Keep' : 'Undo' }}</button>`,
 * })
 * export class MergeButton implements CodeMirrorMergeControl {
 *   readonly type = input.required<CodeMirrorMergeControlType>();
 *   readonly triggered = output<CodeMirrorMergeControlEvent>();
 * }
 * ```
 */
export interface CodeMirrorMergeControl {
  readonly type: InputSignal<CodeMirrorMergeControlType>;
  readonly triggered: OutputEmitterRef<CodeMirrorMergeControlEvent>;
}

// ---------------------------------------------------------------------------
// use*() features of withDiffConfig()
// ---------------------------------------------------------------------------

/** Brand of a diff feature. Its value is the feature's kind. */
const DIFF_FEATURE = Symbol('CODEMIRROR_DIFF_FEATURE');

/** Kinds of `use*()` diff features. A const object, not an `enum`: erasable syntax only. */
export const CodeMirrorDiffFeatureKind = {
  MergeControls: 'mergeControls',
  KeyMap: 'keyMap',
  KeyMapFn: 'keyMapFn',
} as const;

export type CodeMirrorDiffFeatureKind = (typeof CodeMirrorDiffFeatureKind)[keyof typeof CodeMirrorDiffFeatureKind];

/** What a `use*()` function returns, passed to `withDiffConfig()` after the config. */
export interface CodeMirrorDiffFeature<Kind extends CodeMirrorDiffFeatureKind = CodeMirrorDiffFeatureKind> {
  readonly [DIFF_FEATURE]: Kind;
  /** Internal: the control component. */
  readonly mergeControls?: Type<CodeMirrorMergeControl>;
  /** Internal: runs in `withDiffConfig()`'s injection context. See `/commands`. */
  readonly keyMap?: () => readonly KeyBinding[];
}

/**
 * Internal: builds a diff feature. Exported (`ɵ`) only for this package's secondary entry points,
 * such as `@obsidiancodes/ngx-codemirror-diff/commands`. Not public API.
 */
export function ɵcreateDiffFeature<const Kind extends CodeMirrorDiffFeatureKind>(
  kind: Kind,
  parts: Omit<CodeMirrorDiffFeature<Kind>, typeof DIFF_FEATURE>,
): CodeMirrorDiffFeature<Kind> {
  return { [DIFF_FEATURE]: kind, ...parts };
}

/**
 * Your own accept/reject controls: a component, rendered by Angular in each changed chunk
 * (twice: `type` `'accept'` and `'reject'`). Unless `mergeControls: false`.
 * Without it: CodeMirror's plain buttons. Their labels: `EditorState.phrases` ("Accept", "Reject");
 * their style: `.cm-chunkButtons button[name=accept]`.
 *
 * @example
 * ```ts
 * withDiffConfig({}, useDiffMergeControls(MergeButton))
 * ```
 */
export function useDiffMergeControls(
  component: Type<CodeMirrorMergeControl>,
): CodeMirrorDiffFeature<typeof CodeMirrorDiffFeatureKind.MergeControls> {
  return ɵcreateDiffFeature(CodeMirrorDiffFeatureKind.MergeControls, { mergeControls: component });
}

type KindOf<Feature> = Feature extends CodeMirrorDiffFeature<infer Kind> ? Kind : never;

/** Error type when both kinds of an exclusive pair are present. */
type Exclusive<Kinds, A, B, Message extends string> = A extends Kinds
  ? B extends Kinds
    ? { [K in Message]: never }
    : unknown
  : unknown;

/** Compile-time check of the exclusive pair: one key map. */
type CheckDiffFeatures<Features extends readonly CodeMirrorDiffFeature[]> = Exclusive<
  KindOf<Features[number]>,
  typeof CodeMirrorDiffFeatureKind.KeyMap,
  typeof CodeMirrorDiffFeatureKind.KeyMapFn,
  'withDiffConfig: useCustomDiffKeyMap() and useCustomDiffKeyMapFn() cannot be combined'
>;

/** Runtime twin of `CheckDiffFeatures`. */
const EXCLUSIVE_PAIRS = [
  [CodeMirrorDiffFeatureKind.KeyMap, CodeMirrorDiffFeatureKind.KeyMapFn, 'useCustomDiffKeyMap() and useCustomDiffKeyMapFn()'],
] as const;

// ---------------------------------------------------------------------------
// withDiffConfig()
// ---------------------------------------------------------------------------

/**
 * Internal: the resolved config a diff mode reads. Values plus what the `use*()` features
 * resolved to, in `withDiffConfig()`'s injection context.
 */
export interface ɵCodeMirrorDiffDefaults extends CodeMirrorDiffConfig {
  /** From `useDiffMergeControls()`. Each editor turns it into CodeMirror controls, with its own injectors. */
  readonly mergeControlsComponent?: Type<CodeMirrorMergeControl>;
  /** Diff key bindings, active only while a diff is on. None: no diff keys. */
  readonly keyMap?: readonly KeyBinding[];
}

/**
 * Internal: the nearest `withDiffConfig()`, resolved; `{}` without one.
 * Exported (`ɵ`) only for this package's secondary entry points. Not public API.
 */
export const ɵCODEMIRROR_DIFF_CONFIG = new InjectionToken<ɵCodeMirrorDiffDefaults>('CODEMIRROR_DIFF_CONFIG', {
  factory: () => ({}),
});

/**
 * Diff config for every diff below this injector. Pass it to `provideCodeMirrorConfig()`.
 * Adds no extension by itself: a diff mode (`ngxUnifiedDiff` from `/unified`) reads it.
 * A lower level replaces the parent's. Each `use*()` at most once; exclusive pairs (compile error):
 * `useCustomDiffKeyMap()` / `useCustomDiffKeyMapFn()`.
 *
 * @example
 * ```ts
 * provideCodeMirrorConfig(
 *   {},
 *   withDiffConfig(
 *     { gutter: false, allowInlineDiffs: true, collapseUnchanged: { margin: 2 } },
 *     useDiffMergeControls(MergeButton),
 *     useCustomDiffKeyMap([{ key: 'Alt-ArrowDown', run: goToNextChunk }]),
 *   ),
 * )
 * ```
 */
export function withDiffConfig<const Features extends readonly CodeMirrorDiffFeature[]>(
  config: CodeMirrorDiffConfig = {},
  ...features: Features & CheckDiffFeatures<Features>
): CodeMirrorFeature<'diff'> {
  if (typeof ngDevMode === 'undefined' || ngDevMode) {
    assertDiffFeatures(features);
  }
  return createCodeMirrorFeature('diff', {
    providers: [
      {
        provide: ɵCODEMIRROR_DIFF_CONFIG,
        // Injection context: every use*() resolves here.
        useFactory: (): ɵCodeMirrorDiffDefaults => {
          const mergeControlsComponent = features.find((feature) => feature.mergeControls)?.mergeControls;
          const keyMap = features.find((feature) => feature.keyMap)?.keyMap?.();
          return {
            ...config,
            ...(mergeControlsComponent ? { mergeControlsComponent } : {}),
            ...(keyMap ? { keyMap } : {}),
          };
        },
      },
    ],
  });
}

/** Runtime twin of `CheckDiffFeatures`, plus: each `use*()` at most once. */
function assertDiffFeatures(features: readonly CodeMirrorDiffFeature[]): void {
  const kinds = new Set<CodeMirrorDiffFeatureKind>();
  for (const feature of features) {
    const kind = feature[DIFF_FEATURE];
    if (kinds.has(kind)) {
      throw new Error(`withDiffConfig: "${kind}" passed more than once.`);
    }
    kinds.add(kind);
  }
  for (const [a, b, names] of EXCLUSIVE_PAIRS) {
    if (kinds.has(a) && kinds.has(b)) {
      throw new Error(`withDiffConfig: ${names} cannot be combined.`);
    }
  }
}
