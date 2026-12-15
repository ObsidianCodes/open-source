import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Renderer2,
  ViewEncapsulation,
  afterNextRender,
  afterRenderEffect,
  booleanAttribute,
  computed,
  contentChild,
  effect,
  forwardRef,
  inject,
  input,
  signal,
  untracked,
  type Signal,
} from '@angular/core';
import { MergeView, getChunks, type Chunk } from '@codemirror/merge';
import { EditorState, Prec, type Extension, type Text } from '@codemirror/state';
import { EditorView, ViewPlugin, type Command } from '@codemirror/view';
import {
  ɵCodeMirrorController,
  ɵdescribeConflict,
  type CodeMirrorEditor,
} from '@obsidiancodes/ngx-codemirror';
import { SPLIT_DIFF_CONFIG } from './config';
import { NgxCodeMirrorRevertControlDirective } from './revert-control.directive';
import { SPLIT_DIFF_SIDES, type SplitDiffSides } from './sides';

/**
 * A diff in two editors side by side: `original`, and `doc` with what changed. Unchanged lines stay
 * aligned. Options: `withSplitDiff()`.
 *
 * Both editors have the configured extensions. For one side only: `<ngx-code-mirror-split-original>`,
 * `<ngx-code-mirror-split-doc>`. Both scroll as one: give the element a height.
 *
 * Both inputs are one-way: read the texts with `getText()` and `getOriginal()`.
 *
 * @example
 * ```html
 * <ngx-code-mirror-split-diff-editor [original]="before()" [doc]="after()" #diff="ngxCodeMirrorSplitDiff" />
 * {{ diff.chunks().length }} changes
 * ```
 */
@Component({
  selector: 'ngx-code-mirror-split-diff-editor',
  exportAs: 'ngxCodeMirrorSplitDiff',
  template: '',
  // CodeMirror makes its DOM outside Angular: emulated styles don't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-code-mirror-split-diff-editor {
      display: block;
    }
    ngx-code-mirror-split-diff-editor > .cm-mergeView {
      height: 100%;
      overflow: auto;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    { provide: SPLIT_DIFF_SIDES, useExisting: forwardRef(() => NgxCodeMirrorSplitDiffEditor) },
  ],
  // The name goes on CodeMirror's editable elements: not on the host too.
  host: { '[attr.aria-label]': 'null', '[attr.original-aria-label]': 'null' },
})
export class NgxCodeMirrorSplitDiffEditor implements SplitDiffSides {
  private readonly parent = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly renderer = inject(Renderer2);
  private readonly config = inject(SPLIT_DIFF_CONFIG);

  /** What `doc` is compared with. When it changes, edits in `doc` stay. */
  readonly original = input<string | Text>('');
  /**
   * The changed document, to open. When it changes, the diff opens the new one, compared with
   * `original` again: undo history and reverted changes start over.
   */
  readonly doc = input<string | Text>('');
  /** The user can't change `doc`, but can focus, select and copy it. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** The same for the original. Default `true`. Revert controls still write to it (`'b-to-a'`). */
  readonly originalReadonly = input(true, { transform: booleanAttribute });
  /** Name of the changed document, for screen readers. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Name of the original, for screen readers. */
  readonly originalAriaLabel = input<string>(undefined, { alias: 'original-aria-label' });

  // The original has no undo history worth resetting: opening it is a new text.
  private readonly originalController = new ɵCodeMirrorController((doc) =>
    this.originalController.setDoc(doc),
  );
  // A fresh state would lose what MergeView keeps in it: a new MergeView instead.
  private readonly docController = new ɵCodeMirrorController((doc) => this.mount(doc));
  /** The original's editor: `run()`, `select()`, `view`... */
  readonly originalEditor: CodeMirrorEditor = this.originalController;
  /** The changed document's editor. */
  readonly docEditor: CodeMirrorEditor = this.docController;

  private readonly mergeView = signal<MergeView | null>(null);
  /**
   * Advanced: the raw `MergeView`. `null` before it renders, another one after `doc` changes.
   * The component owns it: don't `destroy()` it.
   */
  readonly merge: Signal<MergeView | null> = this.mergeView.asReadonly();

  private readonly editorChunks = this.docController.select((state) => getChunks(state)?.chunks);
  /** The changes. Positions: `fromA`/`toA` in the original, `fromB`/`toB` in the text. */
  readonly chunks: Signal<readonly Chunk[]> = computed(() => this.editorChunks() ?? []);

  private readonly revertControl = contentChild(NgxCodeMirrorRevertControlDirective);
  /** What the config and the revert template give. */
  private readonly options = computed(() => {
    const control = this.revertControl();
    if (!control) return { ...this.config, renderRevertControl: undefined };
    const revertControls = this.config.revertControls ?? 'a-to-b';
    return {
      ...this.config,
      revertControls,
      renderRevertControl: () => control.render(revertControls),
    };
  });

  /** `MergeView` places the revert controls from the top of the text: a panel above it moves them down. */
  private readonly alignRevertControls = {
    key: 'ngxAlignRevertControls',
    read: (view: EditorView) => view.scrollDOM.offsetTop,
    write: (top: number, view: EditorView) => {
      const controls = view.dom.closest('.cm-mergeView')?.querySelector('.cm-merge-revert');
      if (controls) this.renderer.setStyle(controls, 'margin-top', `${top}px`);
    },
  };

  constructor() {
    this.originalController.extension(() =>
      sideExtension(this.originalReadonly(), this.originalAriaLabel()),
    );
    this.docController.extension(() => sideExtension(this.readonly(), this.ariaLabel()));

    this.originalController.extension(
      ViewPlugin.define((view) => {
        const align = () => view.requestMeasure(this.alignRevertControls);
        align();
        // Every update: a panel that comes or goes doesn't count as a geometry change.
        return { update: align };
      }),
    );

    let lastOriginal: string | Text | undefined;
    let lastDoc: string | Text | undefined;
    effect(() => {
      const original = this.original();
      const doc = this.doc();
      untracked(() => {
        // Opening takes the original too.
        const opened = doc !== lastDoc && this.docController.load(doc);
        if (original !== lastOriginal && !(opened && this.mergeView()))
          this.originalController.setDoc(original);
        lastOriginal = original;
        lastDoc = doc;
      });
    });

    // After render: inputs are set, so the documents and extensions are in the first states.
    afterNextRender(() => this.mount());

    // A revert template that comes or goes later. After render: the content query and the
    // MergeView are settled, and this only writes CodeMirror's DOM.
    let mountedOptions: unknown;
    afterRenderEffect({
      write: () => {
        const options = this.options();
        const merge = this.merge();
        if (!merge) return;
        const { revertControls, renderRevertControl } = options;
        if (mountedOptions && mountedOptions !== options) {
          untracked(() => merge.reconfigure({ revertControls, renderRevertControl }));
        }
        mountedOptions = options;
        this.revertControl()?.watch(merge.dom);
      },
    });

    inject(DestroyRef).onDestroy(() => this.unmount());
  }

  /** The changed text. Built on each call: call it when you need it (save). */
  getText(): string {
    return this.docController.getText();
  }

  /** The original's text. Built on each call. */
  getOriginal(): string {
    return this.originalController.getText();
  }

  /** Runs a CodeMirror command on the changed document: `run(goToNextChunk)`, `run(undo)`. */
  run(command: Command): boolean {
    return this.docController.run(command);
  }

  /** A new `MergeView`, in place of the one before. */
  private mount(doc?: string | Text): void {
    const hadFocus = untracked(this.docController.view)?.hasFocus;
    this.unmount();
    const merge = ɵdescribeConflict(
      () =>
        new MergeView({
          ...untracked(this.options),
          a: this.originalController.stateConfig(untracked(this.original)),
          b: this.docController.stateConfig(doc),
          parent: this.parent,
        }),
    );
    this.originalController.attach(merge.a);
    this.docController.attach(merge.b);
    this.mergeView.set(merge);
    if (hadFocus) merge.b.focus();
  }

  private unmount(): void {
    const merge = untracked(this.mergeView);
    this.mergeView.set(null);
    this.originalController.detach();
    this.docController.detach();
    merge?.destroy();
  }
}

function sideExtension(readonly: boolean, label: string | undefined): Extension {
  return [
    readonly ? Prec.highest(EditorState.readOnly.of(true)) : [],
    label ? EditorView.contentAttributes.of({ 'aria-label': label }) : [],
  ];
}
