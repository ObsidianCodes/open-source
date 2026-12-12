import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  forwardRef,
  inject,
  input,
  signal,
  untracked,
  ViewContainerRef,
  type EmbeddedViewRef,
  type Signal,
  type TemplateRef,
} from '@angular/core';
import { MergeView, getChunks, type MergeConfig } from '@codemirror/merge';
import { Compartment, EditorState, Prec, type Extension, type Text } from '@codemirror/state';
import { keymap, type Command } from '@codemirror/view';
import { ɵCodeMirrorEditorBinding, ɵinjectCodeMirrorSetup, type CodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';
import { ɵCODEMIRROR_DIFF_CONFIG, ɵchangedOptions, ɵsameOptions, type ɵCodeMirrorDiffDefaults } from '@obsidiancodes/ngx-codemirror-diff';
import { CODEMIRROR_SPLIT_DIFF, type CodeMirrorSplitDiff } from './split-diff-container';
import { NgxSplitDiffRevert, type CodeMirrorRevertContext } from './split-diff-revert.directive';

/**
 * Per-instance split diff options. Override `withDiffConfig()`'s values key by key
 * (`diffConfig` and `collapseUnchanged` are replaced whole, not merged).
 * Changed later: applied with `MergeView.reconfigure()`, the editors stay.
 */
export type CodeMirrorSplitDiffOptions = MergeConfig;

/**
 * Split diff: two editors side by side, `original` (a) and `value` (b), unchanged lines aligned.
 * A `MergeView` from `@codemirror/merge`: it creates both editors. Both get the nearest config,
 * features and theme (followed live), as on `<ngx-codemirror-editor>`.
 *
 * An editor, not a form field: no string built by itself.
 * - `[original]` and `[value]`: one-way (`string | Text`), loaded when they change. Edits (revert
 *   arrows included) don't flow back: read {@link docA} / {@link docB}, or {@link getText} on save.
 *   Load a text again (reset, even to the same input): {@link setDoc}.
 * - Revert arrows: `revertControls` turns them on; your own: `<button *ngxSplitDiffRevert="let direction">` inside.
 * - `options`: this instance's `MergeConfig`, over `withDiffConfig()`'s values (shared and split-only flags).
 * - Diff keys from `useCustomDiffKeyMap()` work in both editors.
 * - Scrolls as one: give the host a height (`class`, style).
 *
 * @example
 * ```html
 * <ngx-codemirror-split-diff-editor class="h-96" [original]="before" [value]="after" originalReadonly #split="ngxSplitDiff" />
 * save() { api.save(this.split().getText('b')); }
 * ```
 */
@Component({
  selector: 'ngx-codemirror-split-diff-editor',
  exportAs: 'ngxSplitDiff',
  template: '',
  // CodeMirror builds its DOM outside Angular, so emulated styles can't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-codemirror-split-diff-editor {
      display: block;
    }
    /* One scroll for both editors (CodeMirror's MergeView isn't scrollable by itself). */
    ngx-codemirror-split-diff-editor .cm-mergeView {
      height: 100%;
      overflow: auto;
    }
    ngx-codemirror-split-diff-editor .cm-mergeView .cm-editor {
      height: auto;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: CODEMIRROR_SPLIT_DIFF, useExisting: forwardRef(() => NgxSplitDiffEditor) }],
  host: { '[class]': 'hostClass()' },
})
export class NgxSplitDiffEditor implements CodeMirrorSplitDiff {
  /** Side a: the document compared with. One-way: a `Text` (another editor's `doc()`) builds no string. */
  readonly original = input<string | Text>('');
  /** Side b: the changed document. One-way, like {@link original}. */
  readonly value = input<string | Text>('');
  /** This instance's options, over `withDiffConfig()`'s. */
  readonly options = input<CodeMirrorSplitDiffOptions>({});
  /** Side a read-only. Default `false` (CodeMirror's). */
  readonly originalReadonly = input(false, { transform: booleanAttribute });
  /** Side b read-only. Default `false`. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Classes for the host element. */
  readonly hostClass = input('', { alias: 'class' });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly config = inject(ɵCODEMIRROR_DIFF_CONFIG);
  private readonly defaults = toSplitOptions(this.config);

  private readonly mergeView = signal<MergeView | null>(null);
  private readonly viewContainer = inject(ViewContainerRef);
  /** The revert arrow's look, from the content. */
  private readonly revertTemplate = contentChild(NgxSplitDiffRevert);
  /** Revert buttons rendered from the template, by element. Destroyed once CodeMirror removes the element. */
  private readonly revertViews = new Map<HTMLElement, EmbeddedViewRef<CodeMirrorRevertContext>>();
  /** For `renderRevertControl`: stable while the template is the same (options compare it by reference). */
  private readonly renderRevert = computed(() => {
    const template = this.revertTemplate()?.template;
    return template ? () => this.createRevert(template) : undefined;
  });
  /** Destroys template arrows CodeMirror removed: scrolled out, chunks changed, controls off. */
  private readonly revertObserver = new MutationObserver(() => this.sweepReverts());

  /** Diff keys from `useCustomDiffKeyMap()`, in both editors: high precedence over the default key map. */
  private readonly keys = this.config.keyMap ? Prec.high(keymap.of(this.config.keyMap)) : [];
  /** Config, features and live theme, for both editors. */
  private readonly setup = ɵinjectCodeMirrorSetup(() => {
    const view = this.mergeView();
    return view ? [view.a, view.b] : [];
  });
  /** Read-only per editor: one compartment, a slot in each state. */
  private readonly readOnly = new Compartment();
  /** Each side's editor contract, over the `MergeView`'s view. */
  private readonly sideA = new ɵCodeMirrorEditorBinding();
  private readonly sideB = new ɵCodeMirrorEditorBinding();

  /**
   * Side a (the original) as an editor: `view`, `doc`, `select`, `dispatch`, `extension`, `setDoc`, `run`,
   * as on `<ngx-codemirror-editor>`. Feature directives reach it on `<ngx-codemirror-split-original>`.
   */
  readonly a: CodeMirrorEditor = this.sideA;
  /** Side b (the value) as an editor, like {@link a}. On `<ngx-codemirror-split-value>`. */
  readonly b: CodeMirrorEditor = this.sideB;

  /** Side a's document as CodeMirror's `Text`, O(1) per read. `undefined` before render. Whole text: `toString()`, when you need it. */
  readonly docA: Signal<Text | undefined> = this.a.doc;
  /** Side b's document, like {@link docA}. */
  readonly docB: Signal<Text | undefined> = this.b.doc;

  /** This component owns the MergeView: it destroys both views. */
  protected readonly destroyMergeView = this.destroyRef.onDestroy(() => {
    this.revertObserver.disconnect();
    untracked(this.mergeView)?.destroy();
    this.mergeView.set(null);
    this.sideA.detach();
    this.sideB.detach();
  });

  /**
   * The `MergeView` this component owns: both editors (`merge.a`, `merge.b`). `null` before it
   * renders and after destroy.
   *
   * Advanced: the raw CodeMirror API (`merge.b.focus()`, `goToNextChunk(merge.b)`). Unsafe if misused:
   * the component owns the lifecycle. Don't `destroy()` it or `setState()` its editors.
   */
  readonly merge: Signal<MergeView | null> = this.mergeView.asReadonly();

  /** Defaults plus this instance's options. Compared by value: an equal new object doesn't reconfigure. */
  private readonly merged = computed(
    (): MergeConfig => {
      const options = this.options();
      return { ...this.defaults, ...options, renderRevertControl: this.renderRevert() ?? options.renderRevertControl };
    },
    { equal: ɵsameOptions },
  );
  /** The options the MergeView has now: the reconfigure effect sends only what differs. */
  private built: MergeConfig | undefined;

  /** Changed chunks: `fromA`/`toA` in the original, `fromB`/`toB` in the value. Empty before mount. */
  private readonly editorChunks = this.b.select((state) => getChunks(state)?.chunks);
  readonly chunks = computed(() => this.editorChunks() ?? []);

  constructor() {
    afterNextRender(() => {
      this.built = untracked(this.merged);
      const view = new MergeView({
        ...this.built,
        a: { doc: untracked(this.original), extensions: this.extensions(untracked(this.originalReadonly), this.sideA) },
        b: { doc: untracked(this.value), extensions: this.extensions(untracked(this.readonly), this.sideB) },
        parent: this.host.nativeElement,
      });
      this.sideA.attach(view.a);
      this.sideB.attach(view.b);
      this.mergeView.set(view);
      this.revertObserver.observe(view.dom, { childList: true, subtree: true });
    });
  }

  /**
   * Runs a CodeMirror command on one side: `split.run(goToNextChunk)` (the value, `b`), or
   * `split.run(undo, 'a')`. Commands come from `@codemirror/*` as they are. `false` before render.
   * Runs untracked: signals the command reads don't subscribe the caller.
   */
  run(command: Command, side: 'a' | 'b' = 'b'): boolean {
    return this[side].run(command);
  }

  /**
   * Loads a document into one side (default `b`, the value), for changes from outside: a reset, a
   * reload. Unlike the inputs, it applies even when the text equals the last input. Not undoable;
   * a string changes only the part that differs. No-op before render (the inputs load first).
   */
  setDoc(doc: string | Text, side: 'a' | 'b' = 'b'): void {
    untracked(() => this[side].setDoc(doc));
  }

  /** The whole text of one side as a string: one `toString()`, O(n). Call it when you need it (save). `''` before render. */
  getText(side: 'a' | 'b' = 'b'): string {
    return untracked(side === 'a' ? this.docA : this.docB)?.toString() ?? '';
  }

  /**
   * One revert button from the template, as is: CodeMirror positions it (its `.cm-merge-revert button`
   * rule, `top`) and reverts on its `mousedown`. Not cached by CodeMirror: a new one per render.
   */
  private createRevert(template: TemplateRef<CodeMirrorRevertContext>): HTMLElement {
    const direction = untracked(this.merged).revertControls ?? 'a-to-b';
    // In this component's container: change-detected with it, destroyed with it at the latest.
    const view = this.viewContainer.createEmbeddedView(template, { $implicit: direction });
    const [button, ...rest] = view.rootNodes;
    if (rest.length > 0 || !(button instanceof HTMLButtonElement)) {
      view.destroy();
      throw new Error('ngxSplitDiffRevert: `*ngxSplitDiffRevert` goes on a `<button>` (one root element).');
    }
    // Rendered now: CodeMirror inserts it right away.
    view.detectChanges();
    this.revertViews.set(button, view);
    return button;
  }

  private sweepReverts(): void {
    for (const [element, view] of this.revertViews) {
      if (element.isConnected) continue;
      view.destroy();
      this.revertViews.delete(element);
    }
  }

  /**
   * One editor's extensions: features and theme, read-only, diff keys, then its per-editor ones
   * (feature directives on `<ngx-codemirror-split-original>` / `-value`, added so far).
   */
  private extensions(readOnly: boolean, side: ɵCodeMirrorEditorBinding): Extension {
    return [this.setup(), this.readOnly.of(EditorState.readOnly.of(readOnly)), this.keys, side.extensions()];
  }

  // Input changed: load it (only the part that differs, for a string). Each tracks its side's view:
  // its first run after mount compares the docs the view was built with (equal: no-op).
  protected readonly loadOriginal = effect(() => this.a.setDoc(this.original()));
  protected readonly loadValue = effect(() => this.b.setDoc(this.value()));
  protected readonly readonlyOriginal = effect(() => {
    const readOnly = this.originalReadonly();
    this.mergeView()?.a.dispatch({ effects: this.readOnly.reconfigure(EditorState.readOnly.of(readOnly)) });
  });
  protected readonly readonlyValue = effect(() => {
    const readOnly = this.readonly();
    this.mergeView()?.b.dispatch({ effects: this.readOnly.reconfigure(EditorState.readOnly.of(readOnly)) });
  });

  /**
   * Options changed after mount: `MergeView.reconfigure()`. The editors, their docs and cursors stay.
   * Only the changed ones: `collapseUnchanged` sent again collapses the lines the user expanded.
   * Removed ones as `undefined` (CodeMirror's default): a missing key keeps its old value.
   */
  protected readonly reconfigure = effect(() => {
    const options = this.merged();
    const view = this.mergeView();
    if (!view || !this.built || options === this.built) return;
    const changed = ɵchangedOptions(this.built, options);
    this.built = options;
    // Only the MergeView constructor falls back to this default: `undefined` here would mean no limit.
    if ('diffConfig' in changed) changed.diffConfig ??= { scanLimit: 500 };
    view.reconfigure(changed);
  });
}

/** The config as `MergeConfig`: shared and split-only flags. Unified-only flags and `use*()` parts don't apply. */
function toSplitOptions({
  diffConfig,
  highlightChanges,
  gutter,
  collapseUnchanged,
  orientation,
  revertControls,
}: ɵCodeMirrorDiffDefaults): MergeConfig {
  const options: MergeConfig = { diffConfig, highlightChanges, gutter, collapseUnchanged, orientation, revertControls };
  // Unset stays unset: CodeMirror's default applies, and reconfigure() doesn't see an `undefined` key as a change.
  return Object.fromEntries(Object.entries(options).filter(([, value]) => value !== undefined)) as MergeConfig;
}
