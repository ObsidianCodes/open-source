import { InjectionToken, type Provider, type ProviderToken } from "@angular/core";
import type { Extension } from "@codemirror/state";

/** Brand of a feature. Its value is the feature's kind. */
export const CODEMIRROR_FEATURE = Symbol("CODEMIRROR_FEATURE");

/** Kind reserved for the core config's own contribution. */
export const CORE_KIND = "core";

/**
 * What a `with*()` function returns, passed to `provideCodeMirrorConfig()`.
 * Built only through {@link createCodeMirrorFeature}.
 */
export interface CodeMirrorFeature<Kind extends string = string> {
  /** Unique per level. A lower level replaces the parent's feature of the same kind. */
  readonly [CODEMIRROR_FEATURE]: Kind;
  /** The feature's own DI: config tokens, services, injectable classes, and its extensions' provider. */
  readonly providers: readonly Provider[];
  /** Token of the feature's CodeMirror extensions, provided in `providers`. Core injects it at the level. None: no extensions. */
  readonly extensions?: ProviderToken<Extension>;
}

/**
 * Building block for feature libs: every `with*()` returns one of these.
 *
 * @example
 * ```ts
 * const SEARCH_EXTENSIONS = new InjectionToken<Extension>('SEARCH_EXTENSIONS');
 *
 * export function withSearchConfig(config: CodeMirrorSearchConfig = {}): CodeMirrorFeature<'search'> {
 *   return createCodeMirrorFeature('search', {
 *     providers: [{ provide: SEARCH_EXTENSIONS, useFactory: () => searchExtensions(config, inject(SearchService)) }],
 *     extensions: SEARCH_EXTENSIONS,
 *   });
 * }
 * ```
 */
export function createCodeMirrorFeature<const Kind extends string>(
  kind: Kind,
  {
    providers = [],
    extensions,
  }: { readonly providers?: readonly Provider[]; readonly extensions?: ProviderToken<Extension> } = {},
): CodeMirrorFeature<Kind> {
  return { [CODEMIRROR_FEATURE]: kind, providers, extensions };
}

const RAW_EXTENSIONS = new InjectionToken<Extension>("CODEMIRROR_RAW_EXTENSIONS");

/**
 * Escape hatch: raw CodeMirror extensions, for what no `with*()` covers yet.
 * A lower level replaces the parent's.
 */
export function withExtensions(extensions: readonly Extension[]): CodeMirrorFeature<"extensions"> {
  return createCodeMirrorFeature("extensions", {
    providers: [{ provide: RAW_EXTENSIONS, useValue: [...extensions] }],
    extensions: RAW_EXTENSIONS,
  });
}
