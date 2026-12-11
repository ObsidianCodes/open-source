import { InjectionToken, inject } from "@angular/core";
import type { Extension } from "@codemirror/state";
import { keymap, type EditorView, type KeyBinding } from "@codemirror/view";
import { lintGutter, lintKeymap, linter, type Diagnostic } from "@codemirror/lint";
import { createCodeMirrorFeature, type CodeMirrorFeature } from "@obsidiancodes/ngx-codemirror";

/** CodeMirror's `LintConfig` (not exported by `@codemirror/lint`). */
export type CodeMirrorLintOptions = NonNullable<Parameters<typeof linter>[1]>;

/** CodeMirror's `LintGutterConfig` (not exported by `@codemirror/lint`). */
export type CodeMirrorLintGutterOptions = NonNullable<Parameters<typeof lintGutter>[0]>;

/**
 * A diagnostic source. A class with a no-argument constructor; `inject()` in its fields
 * (language service, backend, page state). Sync or async.
 */
export interface CodeMirrorLinter {
  lint(view: EditorView): readonly Diagnostic[] | Promise<readonly Diagnostic[]>;
}

/**
 * Lint config: values only. `linter()` options are flat at the top: CodeMirror applies them
 * editor-wide, to every linter.
 */
export interface CodeMirrorLintConfig extends CodeMirrorLintOptions {
  /**
   * Diagnostic sources: Injectable classes. if you have to provide non-injectable classes
   * make sure they don't define constructor parameters, avoiding these classes is preferred.
   */
  readonly linters?: readonly (new () => CodeMirrorLinter)[];
  /** Gutter markers. `true` (default) = CodeMirror defaults, object = `lintGutter()` options, `false` = none. */
  readonly gutter?: boolean | CodeMirrorLintGutterOptions;
  /**
   * Key bindings. `true` (default) = `lintKeymap` (Mod-Shift-m panel, F8 next),
   * array = your own (spread `lintKeymap` to keep the defaults), `false` = none.
   */
  readonly keymap?: boolean | readonly KeyBinding[];
}

const LINT_EXTENSIONS = new InjectionToken<Extension>("CODEMIRROR_LINT_EXTENSIONS");

/**
 * Lint for every editor below this injector. Pass it to `provideCodeMirrorConfig()`.
 * A lower level replaces the parent's lint.
 *
 * @example
 * ```ts
 * provideCodeMirrorConfig(
 *   {},
 *   withLintConfig({ linters: [JsLinter], delay: 300, autoPanel: true, gutter: { hoverTime: 200 } }),
 * )
 * ```
 */
export function withLintConfig(config: CodeMirrorLintConfig = {}): CodeMirrorFeature<"lint"> {
  const linters = config.linters ?? [];
  return createCodeMirrorFeature("lint", {
    providers: [
      ...linters,
      {
        provide: LINT_EXTENSIONS,
        useFactory: () =>
          lintExtensions(
            config,
            linters.map((type) => inject(type)),
          ),
      },
    ],
    extensions: LINT_EXTENSIONS,
  });
}

function lintExtensions(config: CodeMirrorLintConfig, linters: readonly CodeMirrorLinter[]): Extension {
  const { linters: _types, gutter = true, keymap: keys = true, ...options } = config;
  return [
    // Options are editor-wide: set once, linters go without.
    linter(null, options),
    linters.map((source) => linter((view) => source.lint(view))),
    gutter === false ? [] : lintGutter(gutter === true ? {} : gutter),
    keys === false ? [] : keymap.of(keys === true ? lintKeymap : keys),
  ];
}
