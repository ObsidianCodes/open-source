import { inject, type Provider } from '@angular/core';
import {
  CONFIG,
  EXTENSION_ITEMS,
  THEME,
  type CodeMirrorConfig,
  type CodeMirrorExtensionItem,
  type CodeMirrorTheme,
} from './tokens';

/** Part of the editors' configuration. Made by `with*()` functions, passed to {@link provideCodeMirror}. */
export interface CodeMirrorFeature {
  /** Internal: which `with*()`. */
  readonly ɵkind: string;
  /** Internal. */
  readonly ɵproviders: readonly Provider[];
  /** Internal: extension items this level adds, ahead of its parents'. */
  readonly ɵitems?: readonly CodeMirrorExtensionItem[];
}

/**
 * Configures every editor below this injector (app, route, component or directive).
 * Levels add up, and the nearest one wins.
 *
 * @example
 * ```ts
 * provideCodeMirror(
 *   { tabSize: 2 },
 *   withExtensions([history(), keymap.of(defaultKeymap), LINT]),
 *   withTheme({ dark: oneDark }),
 * )
 * ```
 */
export function provideCodeMirror(
  config: CodeMirrorConfig = {},
  ...features: readonly CodeMirrorFeature[]
): Provider[] {
  if (typeof ngDevMode === 'undefined' || ngDevMode) {
    const kinds = features.map((feature) => feature.ɵkind);
    const repeated = kinds.find((kind, index) => kinds.indexOf(kind) !== index);
    if (repeated) throw new Error(`provideCodeMirror: ${repeated}() passed more than once.`);
  }
  return [
    {
      provide: CONFIG,
      useFactory: (): CodeMirrorConfig => {
        const values = Object.entries(config).filter(([, value]) => value !== undefined);
        return {
          ...inject(CONFIG, { skipSelf: true, optional: true }),
          ...Object.fromEntries(values),
        };
      },
    },
    ...extensionItemsProvider(features.flatMap((feature) => feature.ɵitems ?? [])),
    ...features.flatMap((feature) => feature.ɵproviders),
  ];
}

/** One provider for every feature's items: this level's, then the parents'. */
function extensionItemsProvider(items: readonly CodeMirrorExtensionItem[]): Provider[] {
  if (!items.length) return [];
  return [
    {
      provide: EXTENSION_ITEMS,
      useFactory: () => [
        ...items,
        ...(inject(EXTENSION_ITEMS, { skipSelf: true, optional: true }) ?? []),
      ],
    },
  ];
}

/**
 * CodeMirror extensions, as they come from their packages. In order: the first one wins.
 * Added to the parents', ahead of them.
 *
 * List a token instead of an extension when it needs services, or when a level below may replace it.
 *
 * @example
 * ```ts
 * export const LINT = new InjectionToken<Extension>('LINT', {
 *   factory: () => {
 *     const rules = inject(LintRules);
 *     return linter((view) => rules.check(view));
 *   },
 * });
 *
 * withExtensions([history(), LINT])
 *
 * // Below: replace it, or remove it with `useValue: []`.
 * { provide: LINT, useFactory: () => linter(inject(StrictRules).check) }
 * ```
 */
export function withExtensions(extensions: readonly CodeMirrorExtensionItem[]): CodeMirrorFeature {
  return { ɵkind: 'withExtensions', ɵproviders: [], ɵitems: extensions };
}

/** The look in light and dark mode. Which one is active: `CODE_MIRROR_THEME_MODE`. Replaces the parents'. */
export function withTheme(theme: CodeMirrorTheme): CodeMirrorFeature {
  return { ɵkind: 'withTheme', ɵproviders: [{ provide: THEME, useValue: theme }] };
}
