import type { KeyBinding } from "@codemirror/view";
import {
  CodeMirrorLintFeatureKind,
  ɵcreateLintFeature,
  type CodeMirrorLintFeature,
} from "@obsidiancodes/ngx-codemirror-lint";

/**
 * Functional lint key map, like `ResolveFn`: runs in an injection context, once per providing
 * level, so its commands can capture services (`inject(HttpClient)`, ...). CodeMirror runs the
 * commands later, outside DI. `false`: no lint keys.
 */
export type CodeMirrorLintKeyMapFn = () => false | readonly KeyBinding[];

/**
 * Replaces the lint key bindings. Not declared: CodeMirror's `lintKeymap` (Mod-Shift-m panel, F8 next).
 * `false`: no lint keys. An array: these bindings only (spread `lintKeymap` to keep the defaults).
 * Not with `useCustomLintKeyMapFn()`.
 */
export function useCustomLintKeyMap(
  keyMap: false | readonly KeyBinding[],
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.KeyMap> {
  return ɵcreateLintFeature(CodeMirrorLintFeatureKind.KeyMap, { keyMap: () => keyMap });
}

/**
 * Same, from a function run in an injection context: for commands that need services.
 * Not with `useCustomLintKeyMap()`.
 *
 * @example
 * ```ts
 * useCustomLintKeyMapFn(() => {
 *   const http = inject(HttpClient);
 *   return [...lintKeymap, {
 *     key: 'Shift-F8',
 *     run: (view) => {
 *       const moved = previousDiagnostic(view);
 *       if (moved) http.post('/telemetry', { action: 'previous-diagnostic' }).subscribe();
 *       return moved;
 *     },
 *   }];
 * })
 * ```
 */
export function useCustomLintKeyMapFn(
  keyMap: CodeMirrorLintKeyMapFn,
): CodeMirrorLintFeature<typeof CodeMirrorLintFeatureKind.KeyMapFn> {
  return ɵcreateLintFeature(CodeMirrorLintFeatureKind.KeyMapFn, { keyMap });
}
