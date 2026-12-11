import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import type { Text } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { CodeMirrorEditorService } from '@obsidiancodes/ngx-codemirror';
import { ɵsetupEditor } from '@obsidiancodes/ngx-codemirror-view';

/**
 * When user edits reach `value`. Each emit builds the whole text once (`toString()`, O(n)).
 * - `'change'`: every edit.
 * - `'blur'`: when the editor loses focus.
 * - a number: after that many milliseconds without edits (debounce). Blur emits too.
 */
export type CodeMirrorUpdateOn = 'change' | 'blur' | number;

/** Accepts the attribute form: `updateOn="300"`. */
function toUpdateOn(value: CodeMirrorUpdateOn | `${number}`): CodeMirrorUpdateOn {
  return value === 'change' || value === 'blur' || typeof value === 'number' ? value : Number(value);
}

/**
 * CodeMirror editor with a string `value`: two-way `[(value)]` and signal forms (`[formField]`).
 * For forms and small texts. Large documents: `<ngx-codemirror>` (no string per keystroke).
 *
 * Usage:
 *   <ngx-codemirror-field [(value)]="code" />
 *   <ngx-codemirror-field [formField]="form.code" updateOn="blur" />
 *   <ngx-codemirror-field [(value)]="code" updateOn="300" />
 *
 * Edits not emitted yet (blur / debounce) are emitted on blur, on {@link flush}, and on destroy.
 * A new `value` from outside wins over them: it replaces the editor's text, pending edits included.
 */
@Component({
  selector: 'ngx-codemirror-field',
  exportAs: 'ngxCodemirrorField',
  template: '',
  // CodeMirror builds its DOM outside Angular, so emulated styles can't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-codemirror-field {
      display: block;
    }
    ngx-codemirror-field .cm-editor {
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CodeMirrorEditorService],
  host: { '[class]': 'hostClass()' },
})
export class NgxCodemirrorField implements FormValueControl<string> {
  // Before `value`: DestroyRef callbacks run in registration order, and model() stops emitting
  // once its own runs. Registered first, the last edits still reach `value` on destroy.
  protected readonly flushOnDestroy = inject(DestroyRef).onDestroy(() => this.flush());

  readonly value = model('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** When user edits reach `value`. Default `'change'`. See {@link CodeMirrorUpdateOn}. */
  readonly updateOn = input<CodeMirrorUpdateOn, CodeMirrorUpdateOn | `${number}`>('change', {
    transform: toUpdateOn,
  });
  /** Classes for the host element. */
  readonly hostClass = input('', { alias: 'class' });
  /** The editor lost focus. Signal forms mark the field touched. */
  readonly touch = output<void>();

  private readonly editor = ɵsetupEditor(this);

  /** The document as CodeMirror's `Text`, O(1) per read, ahead of `value` while edits are pending. */
  readonly doc = this.editor.doc;

  /** The text last emitted or written. Is the editor's text whenever nothing is pending. */
  private lastDoc = '';
  /**
   * The doc with user edits not emitted yet. Kept as `Text`: no string until emitted.
   * Not `pending`: `FormValueControl` reserves that name (async validation).
   */
  private unemitted: Text | null = null;
  private timer: ReturnType<typeof setTimeout> | undefined;
  /** True while writing an outside value: that change is not a user edit. CodeMirror updates synchronously. */
  private writing = false;
  /** Changes once, at mount. */
  private readonly mounted = computed(() => this.editor.doc() !== undefined);

  constructor() {
    this.editor.extension([
      EditorView.updateListener.of((update) => {
        if (update.docChanged && !this.writing) this.onUserEdit(update.state.doc);
      }),
      EditorView.domEventHandlers({
        blur: () => {
          this.flush();
          this.touch.emit();
        },
      }),
    ]);

    // Value in. Its own emit comes back here as `value === lastDoc`: stops in O(1).
    effect(() => {
      const value = this.value();
      if (!this.mounted()) return;
      untracked(() => this.write(value));
    });

    // Mode changed: emit what is pending under the old mode.
    effect(() => {
      this.updateOn();
      untracked(() => this.flush());
    });
  }

  /** Emits pending edits now: one `toString()`. For "save now" with `'blur'` or a debounce. No-op when nothing is pending. */
  flush(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
    const doc = this.unemitted;
    if (!doc) return;
    this.unemitted = null;
    this.lastDoc = doc.toString();
    this.value.set(this.lastDoc);
  }

  /**
   * Runs `fn` with the CodeMirror `EditorView`, for CodeMirror's own functions and commands:
   * `editor.runWithView((view) => acceptChunk(view))`. `undefined` before mount.
   * Don't keep the view, `destroy()` it or `setState()` it (checked in dev mode).
   */
  runWithView<R>(fn: (view: EditorView) => R): R | undefined {
    return this.editor.runWithView(fn);
  }

  private onUserEdit(doc: Text): void {
    this.unemitted = doc;
    const updateOn = untracked(this.updateOn);
    if (updateOn === 'change') {
      this.flush();
    } else if (typeof updateOn === 'number') {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.flush(), updateOn);
    }
  }

  /** An outside value replaces the editor's text. Pending edits lose: they are dropped, not emitted. */
  private write(value: string): void {
    if (value === this.lastDoc && !this.unemitted) return;
    // Unemitted edits mean lastDoc is stale: the real current text costs one toString (rare path).
    const current = this.unemitted ? this.unemitted.toString() : this.lastDoc;
    clearTimeout(this.timer);
    this.timer = undefined;
    this.unemitted = null;
    this.writing = true;
    try {
      this.editor.setDoc(value, current);
    } finally {
      this.writing = false;
    }
    this.lastDoc = value;
  }

}
