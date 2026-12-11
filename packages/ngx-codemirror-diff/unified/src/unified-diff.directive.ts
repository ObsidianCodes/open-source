import { Directive, booleanAttribute, computed, effect, inject, input } from "@angular/core";
import { getChunks, unifiedMergeView } from "@codemirror/merge";
import { CodeMirrorEditorService } from "@obsidiancodes/ngx-codemirror";
import { DiffControls } from "./diff-controls.directive";
import { DiffOptions } from "./diff-options.directive";
import { DiffOriginal } from "./diff-original.directive";

/**
 * Unified diff on `<ngx-codemirror>` or `<ngx-codemirror-field>`: the editor shows its doc against `original`,
 * with deleted chunks as read-only widgets above the new text.
 *
 * - The editor's doc is the new side: rejecting a chunk changes it (and `value`, on the field).
 * - `[(ngxUnifiedDiff)]`: the original, two-way. Accepting a chunk changes it.
 * - `ngxUnifiedDiffOptions`: this editor's options, over `withDiffConfig()`'s.
 * - `ngxUnifiedDiffEnabled`: the diff off and on in the same editor: doc, cursor, undo and scroll stay.
 *
 * Composed (directive composition API): each concern is a host directive, this one builds the diff.
 * - `DiffOriginal`: the two-way original.
 * - `DiffOptions`: config + per-editor options, compared by value; diff keys.
 * - `DiffControls`: the `useDiffMergeControls()` component, rendered by Angular.
 *
 * @example
 * ```html
 * <ngx-codemirror-field [(value)]="code" [(ngxUnifiedDiff)]="original" #diff="ngxUnifiedDiff" />
 * <span>{{ diff.chunks().length }} changes</span>
 * ```
 */
@Directive({
  // Both editors provide the service this uses; `value`-bound or not.
  selector: "ngx-codemirror[ngxUnifiedDiff], ngx-codemirror-field[ngxUnifiedDiff]",
  exportAs: "ngxUnifiedDiff",
  hostDirectives: [
    DiffControls,
    { directive: DiffOptions, inputs: ["options: ngxUnifiedDiffOptions"] },
    {
      directive: DiffOriginal,
      inputs: ["original: ngxUnifiedDiff"],
      outputs: ["originalChange: ngxUnifiedDiffChange"],
    },
  ],
})
export class NgxUnifiedDiff {
  /**
   * `false`: no diff, a plain editor. Default `true`. The original keeps its value meanwhile;
   * turning it back on rebuilds the diff from it (unchanged lines collapse again).
   */
  readonly enabled = input(true, { alias: "ngxUnifiedDiffEnabled", transform: booleanAttribute });

  // Same element injector as the component: this is the editor's own service.
  private readonly editor = inject(CodeMirrorEditorService);
  private readonly controls = inject(DiffControls);
  private readonly options = inject(DiffOptions);
  private readonly original = inject(DiffOriginal);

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
    this.extension.reconfigure([unifiedMergeView({ ...options, original: this.original.current() }), this.options.companions]);
  });
}
