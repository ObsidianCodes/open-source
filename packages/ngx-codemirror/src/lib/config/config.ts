import type { Extension } from '@codemirror/state';

/**
 * Root editor config. Provided via `provideCodeMirrorConfig()` at any injector level.
 * Features (lint, search, ...) are NOT here: each feature lib ships its own
 * `provideCodeMirror<Feature>Config()`, see `provideCodeMirrorFeature()`.
 *
 * TODO(api): final shape not decided. Candidates: placeholder, line wrapping,
 * root (shadow DOM), theme presets.
 */
export interface CodeMirrorConfig {
  /** Theme extension. Default none (CodeMirror base styles). */
  theme: Extension;
  /** Escape hatch: raw extensions, appended last. */
  extensions: readonly Extension[];
}

export const CODEMIRROR_DEFAULT_CONFIG: CodeMirrorConfig = {
  theme: [],
  extensions: [],
};

/**
 * Child config wins over parent.
 * TODO(api): decide merge rules. Today: shallow override, `extensions` appended.
 */
export function mergeCodeMirrorConfig(
  parent: CodeMirrorConfig,
  child: Partial<CodeMirrorConfig>,
): CodeMirrorConfig {
  return {
    ...parent,
    ...child,
    extensions: [...parent.extensions, ...(child.extensions ?? [])],
  };
}
