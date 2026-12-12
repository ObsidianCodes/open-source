import { Directive, effect, inject, input, linkedSignal, untracked, type Signal } from '@angular/core';
import { getChunks, getOriginalDoc, originalDocChangeEffect } from '@codemirror/merge';
import { ChangeSet, type Text } from '@codemirror/state';
import { CODEMIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';

/**
 * Host directive of `NgxUnifiedDiffEditor`: the original. In: one-way input (`[ngxUnifiedDiff]`), pushed
 * into the editor when it changes. Out: {@link latest}, the editor's after each accept. No string
 * built by itself.
 */
@Directive()
export class DiffOriginal {
  /**
   * The document the editor's doc is compared with. One-way: accepting a chunk doesn't write back here,
   * read {@link latest}. A `Text` (another editor's `doc()`) builds no string.
   */
  readonly original = input.required<string | Text>();

  // The editor on this element: `ngxCodemirror`, host directive of `<ngx-codemirror-editor>`.
  private readonly editor = inject(CODEMIRROR_EDITOR);

  /** Original as the editor holds it. Guarded: the field is gone once the diff extension is removed. */
  private readonly editorOriginal = this.editor.select((state) =>
    getChunks(state) ? getOriginalDoc(state) : undefined,
  );

  /**
   * The original now: the input's, then the editor's after each accept (a `Text`, O(1)).
   * Kept while the diff is off; a new input replaces it.
   */
  private readonly current = linkedSignal<string | Text>(() => this.original());
  readonly latest: Signal<string | Text> = this.current.asReadonly();

  protected readonly follow = effect(() => {
    const doc = this.editorOriginal();
    if (doc) this.current.set(doc);
  });

  /** Input changed: replace the original. */
  protected readonly push = effect(() => {
    const next = this.original();
    untracked(() => this.replace(next));
  });

  /**
   * Replaces the original, also when it equals the input (a reset after accepts). Diff on: the
   * editor's original now (chunks recomputed). Off or not mounted: the next build reads {@link latest}.
   */
  replace(next: string | Text): void {
    this.current.set(next);
    const current = untracked(this.editorOriginal);
    if (!current || (typeof next === 'string' ? next === current.toString() : next.eq(current))) return;
    this.editor.dispatch((state) => {
      const length = getOriginalDoc(state).length;
      const changes = ChangeSet.of({ from: 0, to: length, insert: next }, length);
      return { effects: originalDocChangeEffect(state, changes) };
    });
  }
}
