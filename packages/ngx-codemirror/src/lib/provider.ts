import { InjectionToken, inject, type Provider } from "@angular/core";
import { EditorState, type Extension } from "@codemirror/state";
import { CODEMIRROR_FEATURE, CORE_KIND, type CodeMirrorFeature } from "./feature/factory";
import { assertUniqueKinds } from "./feature/assert";
import type { CodeMirrorConfig } from "./model";

/** What the editor gets: one level's config merged over its parents, and every visible feature's extensions. */
interface CodeMirrorResolvedConfig {
  /** Merged core config, kept so a child level can merge over it. */
  readonly config: CodeMirrorConfig;
  /** Contributions by kind, parent's first, child kinds replacing the parent's. */
  readonly features: readonly { readonly kind: string; readonly extensions: Extension }[];
}

const EMPTY: CodeMirrorResolvedConfig = { config: {}, features: [] };

/**
 * Resolved config visible from an injector: the nearest `provideCodeMirrorConfig()`, over its
 * parents. Read by editor components (through `CodeMirrorEditorService`). Default: stock CodeMirror.
 */
export const CODEMIRROR_CONFIG = new InjectionToken<CodeMirrorResolvedConfig>("CODEMIRROR_CONFIG", {
  providedIn: "root",
  factory: () => EMPTY,
});

/** Child wins over parent, field by field. Unset child fields keep the parent's value. */
function mergeConfig(parent: CodeMirrorConfig, child: CodeMirrorConfig): CodeMirrorConfig {
  const defined = Object.entries(child).filter(([, value]) => value !== undefined);
  return { ...parent, ...Object.fromEntries(defined) };
}

/** Config values to CodeMirror facets. Unset field = no facet = CodeMirror's default. */
function configExtensions(config: CodeMirrorConfig): Extension {
  return [
    config.tabSize === undefined ? [] : EditorState.tabSize.of(config.tabSize),
    config.lineSeparator === undefined ? [] : EditorState.lineSeparator.of(config.lineSeparator),
    config.allowMultipleSelections === undefined
      ? []
      : EditorState.allowMultipleSelections.of(config.allowMultipleSelections),
  ];
}

/**
 * The one CodeMirror provider: core config plus any `with*()` features, for every editor
 * below this injector. One call per injector level: `bootstrapApplication`, route `providers`,
 * or a component's `providers`. Each level merges its config over the parent's; a feature
 * replaces the parent's feature of the same kind.
 *
 * Returns `Provider[]` (not `EnvironmentProviders`) on purpose, so component-level use stays legal.
 *
 * @example
 * ```ts
 * provideCodeMirrorConfig(
 *   { tabSize: 2 },
 *   withThemeExtension({ initial: 'light', light: myLight, dark: oneDark }),
 *   withLintConfig({ delay: 300, linters: [MyLinter] }),
 * )
 * ```
 */
export function provideCodeMirrorConfig(config: CodeMirrorConfig = {}, ...features: CodeMirrorFeature[]): Provider[] {
  if (typeof ngDevMode === "undefined" || ngDevMode) {
    assertUniqueKinds(features);
  }
  return [
    ...features.flatMap((feature) => feature.providers),
    {
      provide: CODEMIRROR_CONFIG,
      useFactory: (): CodeMirrorResolvedConfig => {
        const parent = inject(CODEMIRROR_CONFIG, { skipSelf: true, optional: true }) ?? EMPTY; // skipSelf causes to ignore root
        const merged = mergeConfig(parent.config, config);
        const level = [
          { kind: CORE_KIND, extensions: configExtensions(merged) },
          ...features.map((feature) => ({
            kind: feature[CODEMIRROR_FEATURE],
            extensions: feature.extensions ? inject(feature.extensions) : [],
          })),
        ];
        const kinds = new Set(level.map((entry) => entry.kind));
        return {
          config: merged,
          features: [...parent.features.filter((entry) => !kinds.has(entry.kind)), ...level],
        };
      },
    },
  ];
}


