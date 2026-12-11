import type { KeyBinding } from '@codemirror/view';
import {
  CodeMirrorDiffFeatureKind,
  ɵcreateDiffFeature,
  type CodeMirrorDiffFeature,
} from '@obsidiancodes/ngx-codemirror-diff';

/**
 * Functional diff key map, like `ResolveFn`: runs in an injection context, once per providing
 * level, so its commands can capture services. CodeMirror runs the commands later, outside DI.
 */
export type CodeMirrorDiffKeyMapFn = () => readonly KeyBinding[];

/**
 * Diff key bindings, active only while a diff is on (per editor). CodeMirror defines no diff key map,
 * so there is none by default. Commands come from `@codemirror/merge` as they are: `goToNextChunk`,
 * `goToPreviousChunk`, `acceptChunk`, `rejectChunk`. Bound with high precedence: they win over
 * the default key map on the same keys. Not with `useCustomDiffKeyMapFn()`.
 *
 * @example
 * ```ts
 * useCustomDiffKeyMap([
 *   { key: 'Alt-ArrowDown', run: goToNextChunk },
 *   { key: 'Alt-ArrowUp', run: goToPreviousChunk },
 *   { key: 'Mod-Alt-y', run: (view) => acceptChunk(view) },
 *   { key: 'Mod-Alt-n', run: (view) => rejectChunk(view) },
 * ])
 * ```
 */
export function useCustomDiffKeyMap(
  keyMap: readonly KeyBinding[],
): CodeMirrorDiffFeature<typeof CodeMirrorDiffFeatureKind.KeyMap> {
  return ɵcreateDiffFeature(CodeMirrorDiffFeatureKind.KeyMap, { keyMap: () => keyMap });
}

/**
 * Same, from a function run in an injection context: to wrap command execution with services
 * (audit, telemetry). CodeMirror still runs the commands. Not with `useCustomDiffKeyMap()`.
 *
 * @example
 * ```ts
 * useCustomDiffKeyMapFn(() => {
 *   const audit = inject(AuditLog);
 *   return [{
 *     key: 'Mod-Alt-y',
 *     run: (view) => {
 *       const accepted = acceptChunk(view);
 *       if (accepted) audit.record('diff-accept');
 *       return accepted;
 *     },
 *   }];
 * })
 * ```
 */
export function useCustomDiffKeyMapFn(
  keyMap: CodeMirrorDiffKeyMapFn,
): CodeMirrorDiffFeature<typeof CodeMirrorDiffFeatureKind.KeyMapFn> {
  return ɵcreateDiffFeature(CodeMirrorDiffFeatureKind.KeyMapFn, { keyMap });
}
