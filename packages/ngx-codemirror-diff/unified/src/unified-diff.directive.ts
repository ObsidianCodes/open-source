import { Directive, booleanAttribute, computed, effect, inject, input, model, untracked } from "@angular/core";
import { getChunks, getOriginalDoc, originalDocChangeEffect, unifiedMergeView } from "@codemirror/merge";
import { ChangeSet } from "@codemirror/state";
import { CodeMirrorEditorService } from "@obsidiancodes/ngx-codemirror";
import { ɵCODEMIRROR_DIFF_CONFIG } from "@obsidiancodes/ngx-codemirror-diff";

/**
 * Per-instance unified diff options. Override `withDiffConfig()`'s defaults key by key
 * (`diffConfig` and `collapseUnchanged` are replaced whole, not merged).
 * `original` is not here: it is the directive's own two-way input.
 */
export type CodeMirrorUnifiedDiffOptions = Omit<Parameters<typeof unifiedMergeView>[0], "original">;

/**
 * Unified diff on `<ngx-codemirror>` or `<ngx-codemirror-field>`: the editor shows its doc against `original`,
 * with deleted chunks as read-only widgets above the new text.
 *
 * - The editor's doc is the new side: rejecting a chunk changes it (and `value`, on the field).
 * - `original` is two-way: accepting a chunk changes it.
 * - Defaults come from `withDiffConfig()`; `ngxUnifiedDiffOptions` overrides them for this editor.
 * - `ngxUnifiedDiffEnabled` turns the diff off and on in the same editor: doc, cursor, undo and scroll stay.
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
})
export class NgxUnifiedDiff {
  // Same element injector as the component: this is the editor's own service.
  private readonly editor = inject(CodeMirrorEditorService);
  private readonly defaults = inject(ɵCODEMIRROR_DIFF_CONFIG);

  /** The document `value` is compared with. Two-way: accepting a chunk updates it. */
  readonly original = model.required<string>({ alias: "ngxUnifiedDiff" });
  /** This editor's options, over `withDiffConfig()`'s defaults. */
  readonly options = input<CodeMirrorUnifiedDiffOptions>({}, { alias: "ngxUnifiedDiffOptions" });
  /**
   * `false`: no diff, a plain editor. Default `true`. `original` keeps its value meanwhile;
   * turning it back on rebuilds the diff from it (unchanged lines collapse again).
   */
  readonly enabled = input(true, { alias: "ngxUnifiedDiffEnabled", transform: booleanAttribute });

  private readonly editorChunks = this.editor.select((state) => getChunks(state)?.chunks);

  /** Changed chunks: `fromA`/`toA` in the original, `fromB`/`toB` in the value. Empty before mount and when disabled. */
  readonly chunks = computed(() => this.editorChunks() ?? []);

  /** Original as the editor holds it. Guarded: the field is gone once the extension is removed. */
  private readonly editorOriginal = this.editor.select((state) =>
    getChunks(state) ? getOriginalDoc(state) : undefined,
  );

  /**
   * Defaults plus this editor's options. Compared by value, so a new but equal options object
   * (an inline literal in a template, a recomputed `computed`) doesn't rebuild the diff.
   */
  private readonly mergedOptions = computed(
    (): CodeMirrorUnifiedDiffOptions => ({ ...this.defaults, ...this.options() }),
    { equal: sameOptions },
  );

  /** Inputs aren't set yet at init: registered empty, filled by `rebuild`'s first run (still before mount). */
  private readonly extension = this.editor.extension([]);

  /** Last original both sides agreed on. Tells which side changed. */
  private synced: string | undefined;

  /**
   * Enabled + options: rebuild the extension (disabled: remove it). unifiedMergeView() can't change
   * one option alone, and its fields are re-initialized: chunks rebuilt, unchanged lines collapsed
   * again (expanded ones too). Only on a real change (see `mergedOptions`). The original comes from
   * the editor when mounted: it may hold an accept the model hasn't caught up with yet.
   */
  protected readonly rebuild = effect(() => {
    if (!this.enabled()) {
      this.extension.reconfigure([]);
      return;
    }
    const options = this.mergedOptions();
    const original = untracked(() => this.editorOriginal()?.toString() ?? this.original());
    this.extension.reconfigure(unifiedMergeView({ ...options, original }));
  });

  /** Original, both ways. Input changed: push it into the editor. Editor changed (accept): emit it. */
  protected readonly originalSync = effect(() => {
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

/** Same options: keys `Object.is`, one level deeper for the nested objects (`diffConfig`, `collapseUnchanged`). */
function sameOptions(a: CodeMirrorUnifiedDiffOptions, b: CodeMirrorUnifiedDiffOptions): boolean {
  return shallowEqual(a, b, (x, y) => Object.is(x, y) || (isPlainObject(x) && isPlainObject(y) && shallowEqual(x, y)));
}

function shallowEqual(a: object, b: object, eq: (x: unknown, y: unknown) => boolean = Object.is): boolean {
  const keysA = Object.keys(a);
  if (keysA.length !== Object.keys(b).length) return false;
  return keysA.every(
    (key) => Object.hasOwn(b, key) && eq((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
  );
}

function isPlainObject(value: unknown): value is object {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype;
}
