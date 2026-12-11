import { Directive, effect, inject, model, untracked } from '@angular/core';
import { getChunks, getOriginalDoc, originalDocChangeEffect } from '@codemirror/merge';
import { ChangeSet } from '@codemirror/state';
import { CodeMirrorEditorService } from '@obsidiancodes/ngx-codemirror';

/**
 * Host directive of `NgxUnifiedDiff`: the original, two-way. Input changed: pushed into the editor.
 * Editor changed (accept): emitted. Exposed as `[(ngxUnifiedDiff)]`.
 */
@Directive()
export class DiffOriginal {
  /** The document the editor's doc is compared with. Two-way: accepting a chunk updates it. */
  readonly original = model.required<string>();

  // Same element injector as the editor component: this is the editor's own service.
  private readonly editor = inject(CodeMirrorEditorService);

  /** Original as the editor holds it. Guarded: the field is gone once the diff extension is removed. */
  private readonly editorOriginal = this.editor.select((state) =>
    getChunks(state) ? getOriginalDoc(state) : undefined,
  );

  /** Last original both sides agreed on. Tells which side changed. */
  private synced: string | undefined;

  /**
   * The original to build a diff from. The editor's when mounted: it may hold an accept the model
   * hasn't caught up with yet. Untracked: a build reads it, it doesn't depend on it.
   */
  current(): string {
    return untracked(() => this.editorOriginal()?.toString() ?? this.original());
  }

  protected readonly sync = effect(() => {
    const next = this.original();
    const current = this.editorOriginal()?.toString();
    if (current === undefined) {
      // Not mounted, or disabled: the next build uses `next`.
      this.synced = next;
      return;
    }
    if (next !== this.synced) {
      this.synced = next;
      if (current !== next) {
        untracked(() =>
          this.editor.dispatch((state) => {
            const length = getOriginalDoc(state).length;
            const changes = ChangeSet.of({ from: 0, to: length, insert: next }, length);
            return { effects: originalDocChangeEffect(state, changes) };
          }),
        );
      }
    } else if (current !== this.synced) {
      this.synced = current;
      this.original.set(current);
    }
  });
}
