import { InjectionToken } from '@angular/core';
import type { EditorView } from '@codemirror/view';
import type { CodeMirrorFeature } from '../config/provide';

/** What is under the pointer: the text range it is about, and the data the template shows. */
export interface CodeMirrorHover<T> {
  readonly pos: number;
  /** End of the range: the tooltip stays while the pointer is over it. */
  readonly end?: number;
  /** Above the text instead of below, when there is room. */
  readonly above?: boolean;
  readonly data: T;
}

/** Finds what is under the pointer, for `ngxCodeMirrorHoverTooltip`. Set it with {@link withHoverSource}. */
export interface CodeMirrorHoverSource<T = unknown> {
  /** What is at `pos`. `side`: -1 when the pointer is before it, 1 after. `null`: no tooltip. */
  hoverAt(
    view: EditorView,
    pos: number,
    side: -1 | 1,
  ): CodeMirrorHover<T> | null | Promise<CodeMirrorHover<T> | null>;
}

/** What the template gets when no source is provided: the word under the pointer. */
export interface CodeMirrorHoveredWord {
  readonly text: string;
  readonly from: number;
  readonly to: number;
}

const WORD_SOURCE: CodeMirrorHoverSource<CodeMirrorHoveredWord> = {
  hoverAt: ({ state }, pos) => {
    const word = state.wordAt(pos);
    if (!word) return null;
    const { from, to } = word;
    return { pos: from, end: to, data: { text: state.sliceDoc(from, to), from, to } };
  },
};

/**
 * What the hover tooltips below show. Not provided: the word under the pointer, as
 * {@link CodeMirrorHoveredWord}. Your own: {@link withHoverSource}. The nearest one wins.
 */
export const CODE_MIRROR_HOVER_SOURCE = new InjectionToken<CodeMirrorHoverSource>(
  'CODE_MIRROR_HOVER_SOURCE',
  { factory: () => WORD_SOURCE },
);

/**
 * What the hover tooltips below show, instead of the word under the pointer. `factory` runs once, in an injection context: `inject()` what you
 * need there. The function it returns is the source's `hoverAt`.
 *
 * @example
 * ```ts
 * provideCodeMirror(
 *   {},
 *   withHoverSource(() => {
 *     const symbols = inject(SymbolIndex);
 *     return (view, pos) => symbols.find(view.state, pos);
 *   }),
 * )
 * ```
 *
 * Have a class already? `{ provide: CODE_MIRROR_HOVER_SOURCE, useExisting: SymbolHoverService }`.
 */
export function withHoverSource<T>(
  factory: () => CodeMirrorHoverSource<T>['hoverAt'],
): CodeMirrorFeature {
  return {
    ɵkind: 'withHoverSource',
    ɵproviders: [
      {
        provide: CODE_MIRROR_HOVER_SOURCE,
        useFactory: (): CodeMirrorHoverSource<T> => ({ hoverAt: factory() }),
      },
    ],
  };
}
