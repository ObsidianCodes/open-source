import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  computed,
  contentChild,
  effect,
  inject,
  input,
  signal,
  untracked,
  type Signal,
} from '@angular/core';
import {
  getChunks,
  getOriginalDoc,
  originalDocChangeEffect,
  unifiedMergeView,
  type Chunk,
} from '@codemirror/merge';
import { ChangeSet, type Text } from '@codemirror/state';
import { EditorView, type Command } from '@codemirror/view';
import { ɵCodeMirrorHostDirective, type CodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';
import { NgxCodeMirrorChunkControlsDirective } from './chunk-controls.directive';
import { UNIFIED_DIFF_CONFIG } from './config';

/**
 * A diff in one editor: `doc`, editable, with what changed since `original` marked in place.
 * Options: `withUnifiedDiff()`.
 *
 * Both inputs are one-way. Accepting a change puts it in the original, rejecting it changes the
 * text: read them with `getOriginal()` and `getText()`.
 *
 * @example
 * ```html
 * <ngx-code-mirror-unified-diff-editor [original]="before()" [doc]="after()" #diff="ngxCodeMirrorUnifiedDiff" />
 * {{ diff.chunks().length }} changes left
 * ```
 */
@Component({
  selector: 'ngx-code-mirror-unified-diff-editor',
  exportAs: 'ngxCodeMirrorUnifiedDiff',
  hostDirectives: [
    { directive: ɵCodeMirrorHostDirective, inputs: ['readonly', 'aria-label', 'aria-labelledby'] },
  ],
  template: '',
  // CodeMirror makes its DOM outside Angular: emulated styles don't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-code-mirror-unified-diff-editor {
      display: block;
    }
    ngx-code-mirror-unified-diff-editor > .cm-editor {
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodeMirrorUnifiedDiffEditor {
  private readonly host = inject(ɵCodeMirrorHostDirective);

  /** What `doc` is compared with. When it changes, edits in the editor stay. */
  readonly original = input<string | Text>('');
  /**
   * The changed document, to open. When it changes, the editor opens the new one, compared with
   * `original` again: undo history and accepted changes start over.
   */
  readonly doc = input<string | Text>('');

  /** The editor: `run()`, `select()`, `view`... */
  readonly editor: CodeMirrorEditor = this.host;

  private readonly editorChunks = this.host.select((state) => getChunks(state)?.chunks);
  /** The changes left. Positions: `fromA`/`toA` in the original, `fromB`/`toB` in the text. */
  readonly chunks: Signal<readonly Chunk[]> = computed(() => this.editorChunks() ?? []);

  private readonly controls = contentChild(NgxCodeMirrorChunkControlsDirective);
  /** The original now: the input's, then the editor's after each accept. */
  private currentOriginal: string | Text = '';
  /** Changes when a document opens: the diff starts over, from the input. */
  private readonly opened = signal(0);

  constructor() {
    const { mergeControls = true, ...config } = inject(UNIFIED_DIFF_CONFIG);

    this.host.extension(() => {
      this.opened(); // used to trigger re-evaluation, hack-ish, review later.
      const controls = mergeControls ? this.controls() : undefined;
      return [
        unifiedMergeView({
          ...config,
          original: this.currentOriginal,
          mergeControls: controls?.createRenderer() ?? mergeControls,
        }),
        controls?.extension ?? [],
      ];
    });
    this.host.extension(
      EditorView.updateListener.of(({ state }) => {
        if (getChunks(state)) this.currentOriginal = getOriginalDoc(state);
      }),
    );
    this.host.onOpen(() => {
      this.currentOriginal = untracked(this.original);
      this.opened.update((count) => count + 1);
    });

    let lastOriginal: string | Text | undefined;
    let lastDoc: string | Text | undefined;
    effect(() => {
      const original = this.original();
      const doc = this.doc();
      untracked(() => {
        // Opening takes the original too.
        const opened = doc !== lastDoc && this.host.load(doc);
        if (!opened && original !== lastOriginal) this.compareWith(original);
        lastOriginal = original;
        lastDoc = doc;
      });
    });
  }

  /** The changed text. Built on each call: call it when you need it (save). */
  getText(): string {
    return this.host.getText();
  }

  /** The original, accepted changes included. Built on each call. */
  getOriginal(): string {
    const original = this.currentOriginal;
    if (typeof original === 'string') return original;
    return original.sliceString(0, undefined, untracked(this.host.view)?.state.lineBreak);
  }

  /** Runs a CodeMirror command: `run(goToNextChunk)`, `run(undo)`. */
  run(command: Command): boolean {
    return this.host.run(command);
  }

  /** Another original for the same text: CodeMirror's effect, so cursor and expanded lines stay. */
  private compareWith(original: string | Text): void {
    this.host.dispatch((state) => {
      const current = getOriginalDoc(state);
      const next = typeof original === 'string' ? state.toText(original) : original;
      if (next.eq(current)) return {};
      const changes = ChangeSet.of({ from: 0, to: current.length, insert: next }, current.length);
      return { effects: originalDocChangeEffect(state, changes) };
    });
  }
}
