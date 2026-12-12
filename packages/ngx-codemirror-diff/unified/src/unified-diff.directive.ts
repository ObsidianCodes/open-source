import { Directive, booleanAttribute, computed, effect, inject, input, untracked, type Signal } from "@angular/core";
import { getChunks, unifiedMergeView } from "@codemirror/merge";
import type { Text } from "@codemirror/state";
import { CODEMIRROR_EDITOR } from "@obsidiancodes/ngx-codemirror";
import { DiffControls } from "./diff-controls.directive";
import { DiffOptions } from "./diff-options.directive";
import { DiffOriginal } from "./diff-original.directive";

/**
 * Unified diff on `<ngx-codemirror-editor>`: the editor shows its doc against `original`,
 * with deleted chunks as read-only widgets above the new text. Not on `<ngx-codemirror-field>`:
 * diffs are editors, not form fields. No string built by itself.
 *
 * - The editor's doc is the new side: rejecting a chunk changes it. Read it with the editor's `doc()`.
 * - `[ngxUnifiedDiff]`: the original, one-way (`string | Text`). Accepting a chunk changes the
 *   editor's copy: read {@link original}, or {@link getOriginal} on save. Load one again: {@link setOriginal}.
 * - `ngxUnifiedDiffOptions`: this editor's options, over `withDiffConfig()`'s.
 * - `ngxUnifiedDiffEnabled`: the diff off and on in the same editor: doc, cursor, undo and scroll stay.
 *
 * Composed (directive composition API): each concern is a host directive, this one builds the diff.
 * - `DiffOriginal`: the original, in and out.
 * - `DiffOptions`: config + per-editor options, compared by value; diff keys.
 * - `DiffControls`: the `ngxUnifiedDiffAccept` / `ngxUnifiedDiffReject` templates, rendered as the controls.
 *
 * @example
 * ```html
 * <ngx-codemirror-editor [content]="code" [ngxUnifiedDiff]="original" #diff="ngxUnifiedDiff" />
 * <span>{{ diff.chunks().length }} changes</span>
 * save() { api.save(this.diff().getOriginal()); }
 * ```
 */
@Directive({
  selector: "ngx-codemirror-editor[ngxUnifiedDiff]",
  exportAs: "ngxUnifiedDiff",
  hostDirectives: [
    DiffControls,
    { directive: DiffOptions, inputs: ["options: ngxUnifiedDiffOptions"] },
    { directive: DiffOriginal, inputs: ["original: ngxUnifiedDiff"] },
  ],
})
export class NgxUnifiedDiffEditor {
  /**
   * `false`: no diff, a plain editor. Default `true`. The original keeps its value meanwhile;
   * turning it back on rebuilds the diff from it (unchanged lines collapse again).
   */
  readonly enabled = input(true, { alias: "ngxUnifiedDiffEnabled", transform: booleanAttribute });

  // The editor on this element: `ngxCodemirror`, host directive of the editor components.
  private readonly editor = inject(CODEMIRROR_EDITOR);
  private readonly controls = inject(DiffControls);
  private readonly options = inject(DiffOptions);
  private readonly diffOriginal = inject(DiffOriginal);

  /**
   * The original now: the input's, then the editor's after each accept (a `Text`: no string built).
   * Kept while the diff is off.
   */
  readonly original: Signal<string | Text> = this.diffOriginal.latest;

  /**
   * Loads an original from outside: a reset, a reload. Unlike the input, it applies even when it
   * equals the last input (the editor's copy may hold accepts). Chunks are recomputed.
   */
  setOriginal(doc: string | Text): void {
    this.diffOriginal.replace(doc);
  }

  /** The original as a string: one `toString()` when a `Text`, O(n). Call it when you need it (save). */
  getOriginal(): string {
    return untracked(this.original).toString();
  }

  private readonly editorChunks = this.editor.select((state) => getChunks(state)?.chunks);

  /** Changed chunks: `fromA`/`toA` in the original, `fromB`/`toB` in the value. Empty before mount and when disabled. */
  readonly chunks = computed(() => this.editorChunks() ?? []);

  /** Inputs aren't set yet at init: registered empty, filled by `rebuild`'s first run (still before mount). */
  private readonly extension = this.editor.extension([]);

  /**
   * Enabled + options: rebuild the extension (disabled: remove it). unifiedMergeView() can't change
   * one option alone, and its fields are re-initialized: chunks rebuilt, unchanged lines collapsed
   * again (expanded ones too). Only on a real change (`DiffOptions` compares by value).
   */
  protected readonly rebuild = effect(() => {
    // A rebuild draws every chunk again: its controls are new components.
    this.controls.destroyAll();
    if (!this.enabled()) {
      this.extension.reconfigure([]);
      return;
    }
    const options = this.options.merged();
    this.extension.reconfigure([unifiedMergeView({ ...options, original: untracked(this.original) }), this.options.companions]);
  });
}
