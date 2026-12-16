import {
  InjectionToken,
  computed,
  inject,
  isSignal,
  signal,
  type Provider,
  type Signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { EditorState, type Extension } from '@codemirror/state';
import type { CodeMirrorFeature } from '@obsidiancodes/ngx-codemirror';
import { isObservable, type Observable } from 'rxjs';
import type { CodeMirrorPhrases } from './phrase-keys';

/** What {@link withPhraseFactory}'s factory may return. Async ones start empty: CodeMirror's English until they arrive. */
export type CodeMirrorPhraseSource =
  | CodeMirrorPhrases
  | Signal<CodeMirrorPhrases>
  | Observable<CodeMirrorPhrases>
  | Promise<CodeMirrorPhrases>;

/** This level's map, from `withPhrases()`. */
const FIXED_PHRASES = new InjectionToken<CodeMirrorPhrases>('CODE_MIRROR_FIXED_PHRASES');

/** This level's source, from `withPhraseFactory()`. */
const PHRASE_SOURCE = new InjectionToken<Signal<CodeMirrorPhrases>>('CODE_MIRROR_PHRASE_SOURCE');

/** Merged, key by key: the parents', this level's map, this level's source. */
const PHRASES = new InjectionToken<Signal<CodeMirrorPhrases>>('CODE_MIRROR_PHRASES');

/** The phrases as an extension. Provided again at each level that has phrases. */
const PHRASES_EXTENSION = new InjectionToken<Signal<Extension>>('CODE_MIRROR_PHRASES_EXTENSION');

const NO_PHRASES: CodeMirrorPhrases = {};

/**
 * CodeMirror's own texts ("Find", "Fold line", screen-reader announcements), translated, as fixed values.
 * Merged key by key over the parents': a level below can change some keys and keep the rest. With
 * {@link withPhraseFactory} at the same level, the factory's win.
 *
 * @example
 * ```ts
 * // Angular i18n, one build per locale
 * provideCodeMirror({}, withPhrases({ Find: $localize`:@@cm.find:Find` }))
 * ```
 */
export function withPhrases(phrases: CodeMirrorPhrases): CodeMirrorFeature {
  return {
    ɵkind: 'withPhrases',
    ɵitems: [PHRASES_EXTENSION],
    ɵproviders: [{ provide: FIXED_PHRASES, useValue: phrases }, ...mergedPhrasesProviders],
  };
}

/**
 * CodeMirror's own texts, translated, from a factory: a map, a signal, an observable or a promise of one.
 * `factory` runs once, in an injection context: `inject()` your translation service there. A signal or an
 * observable updates the editors in place when the language changes. Merged like {@link withPhrases}.
 *
 * @example
 * ```ts
 * // ngx-translate, with { "codemirror": { "Find": "Buscar" } }
 * withPhraseFactory(() => inject(TranslateService).stream('codemirror'))
 *
 * // Transloco
 * withPhraseFactory(() => inject(TranslocoService).selectTranslateObject('codemirror'))
 *
 * // Angular i18n with runtime loadTranslations(): read $localize once they are loaded
 * withPhraseFactory(() => ({ Find: $localize`:@@cm.find:Find` }))
 *
 * // A file per locale
 * withPhraseFactory(() => import(`./i18n/codemirror.${inject(LOCALE_ID)}.json`).then((m) => m.default))
 * ```
 */
export function withPhraseFactory(factory: () => CodeMirrorPhraseSource): CodeMirrorFeature {
  return {
    ɵkind: 'withPhraseFactory',
    ɵitems: [PHRASES_EXTENSION],
    ɵproviders: [
      { provide: PHRASE_SOURCE, useFactory: () => toPhrasesSignal(factory()) },
      ...mergedPhrasesProviders,
    ],
  };
}

/** Same for both features: a level with both provides them twice, to the same effect. */
const mergedPhrasesProviders: Provider[] = [
  {
    provide: PHRASES,
    useFactory: (): Signal<CodeMirrorPhrases> => {
      const parent = inject(PHRASES, { skipSelf: true, optional: true });
      const fixed = inject(FIXED_PHRASES, { self: true, optional: true });
      const source = inject(PHRASE_SOURCE, { self: true, optional: true });
      return computed(() => ({ ...parent?.(), ...fixed, ...source?.() }));
    },
  },
  {
    provide: PHRASES_EXTENSION,
    useFactory: (): Signal<Extension> => {
      const merged = inject(PHRASES);
      return computed(() => EditorState.phrases.of(merged()));
    },
  },
];

/** Any source as a signal. Async ones are empty until their first value. */
function toPhrasesSignal(source: CodeMirrorPhraseSource): Signal<CodeMirrorPhrases> {
  if (isSignal(source)) return source;
  if (isObservable(source)) return toSignal(source, { initialValue: NO_PHRASES });
  if (source instanceof Promise) {
    const loaded = signal(NO_PHRASES);
    source.then(
      (phrases) => loaded.set(phrases),
      (error: unknown) => {
        if (typeof ngDevMode === 'undefined' || ngDevMode) {
          console.warn('withPhraseFactory: the promise was rejected. CodeMirror keeps its own texts.', error);
        }
      },
    );
    return loaded.asReadonly();
  }
  return signal(source).asReadonly();
}
