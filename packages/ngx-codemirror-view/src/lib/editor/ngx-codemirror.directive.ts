import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  effect,
  forwardRef,
  inject,
  input,
  untracked,
  type Signal,
} from '@angular/core';
import { Compartment, EditorState, type Extension, type Text, type TransactionSpec } from '@codemirror/state';
import { EditorView, type Command } from '@codemirror/view';
import {
  CODEMIRROR_EDITOR,
  ɵCodeMirrorEditorBinding,
  ɵinjectCodeMirrorSetup,
  type CodeMirrorEditor,
  type CodeMirrorExtensionHandle,
  type CodeMirrorExtensionOptions,
  type CodeMirrorSelectOptions,
} from '@obsidiancodes/ngx-codemirror';

/**
 * A CodeMirror editor in its host element: creates its view after render (nearest config, features
 * and theme, followed live), destroys it with the host, follows `disabled` / `readonly`, and provides
 * itself as `CODEMIRROR_EDITOR` for feature directives on the element.
 *
 * The editor components apply it as a host directive (`<ngx-codemirror-editor>`, `<ngx-codemirror-field>`);
 * it also works on its own element: `<div ngxCodemirror></div>`.
 *
 * Never turns the document into a string by itself: {@link doc} is CodeMirror's `Text`.
 * TODO: SSR guard, `root` for shadow DOM.
 *
 * Usage:
 *   <ngx-codemirror-editor #editor="ngxCodemirror" />
 *   editor.run(undo); editor.getText();
 */
@Directive({
  selector: '[ngxCodemirror]',
  exportAs: 'ngxCodemirror',
  host: { '[class]': 'hostClass()' },
  providers: [{ provide: CODEMIRROR_EDITOR, useExisting: forwardRef(() => NgxCodemirrorDirective) }],
})
export class NgxCodemirrorDirective implements CodeMirrorEditor {
  /** No editing: no focus, no caret (CodeMirror `EditorView.editable`). Text still selectable as page text. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** No user changes; still focusable and selectable, so users can copy (CodeMirror `EditorState.readOnly`). */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Classes for the host element. */
  readonly hostClass = input('', { alias: 'class' });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  /** The editor contract over the view this directive creates. */
  private readonly editor = new ɵCodeMirrorEditorBinding();

  /**
   * The CodeMirror view in the host. `null` before it renders and after destroy.
   *
   * Advanced: the raw CodeMirror API, for what no input or `run()` covers (`coordsAtPos`, `focus()`, `hasFocus`).
   * Unsafe if misused: the directive owns its lifecycle. Don't `destroy()` it or `setState()` it,
   * and don't keep it past the host. Changes go through `view.dispatch()`.
   */
  readonly view: Signal<EditorView | null> = this.editor.view;

  /**
   * The document as CodeMirror's `Text`, O(1) per read. `undefined` before render.
   * Cheap: `length`, `lines`, `line(n)`, `sliceString()`. The whole text: `toString()`, when you need it.
   */
  readonly doc: Signal<Text | undefined> = this.editor.doc;

  /** Config, features and live theme for this view. */
  private readonly setup = ɵinjectCodeMirrorSetup(() => {
    const view = this.view();
    return view ? [view] : [];
  });
  private readonly editable = new Compartment();
  private readonly readOnly = new Compartment();

  /** See {@link CodeMirrorEditor.select}. */
  select<T>(fn: (state: EditorState) => T, options?: CodeMirrorSelectOptions<T>): Signal<T | undefined> {
    return this.editor.select(fn, options);
  }

  /** See {@link CodeMirrorEditor.dispatch}. */
  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void {
    this.editor.dispatch(spec);
  }

  /** See {@link CodeMirrorEditor.extension}. Called by directives on this element, in their injection context. */
  extension(extension: Extension, options?: CodeMirrorExtensionOptions): CodeMirrorExtensionHandle {
    return this.editor.extension(extension, options);
  }

  /** See {@link CodeMirrorEditor.setDoc}. */
  setDoc(doc: string | Text, current?: string): void {
    this.editor.setDoc(doc, current);
  }

  /**
   * Runs a CodeMirror command: `editor.run(undo)`, `editor.run(acceptChunk)`. Commands come from
   * `@codemirror/*` as they are. The command's result; `false` before the view exists.
   */
  run(command: Command): boolean {
    return this.editor.run(command);
  }

  /** The whole text as a string: one `toString()`, O(n). Call it when you need it (save), not per keystroke. */
  getText(): string {
    return untracked(this.doc)?.toString() ?? '';
  }

  /**
   * Creates the view, after the host renders. Extensions, in order: features and theme, the
   * editable / read-only compartments, then per-editor extensions ({@link extension}; ones added
   * later are appended, same precedence).
   */
  protected readonly mountView = afterNextRender(() => {
    const state = EditorState.create({
      extensions: [this.setup(), this.editable.of([]), this.readOnly.of([]), this.editor.extensions()],
    });
    this.editor.attach(new EditorView({ state, parent: this.host }));
  });

  protected readonly destroyView = inject(DestroyRef).onDestroy(() => {
    untracked(this.view)?.destroy();
    this.editor.detach();
  });

  // Each also tracks the view, so it reruns once there is one.
  protected readonly followDisabled = effect(() => {
    const editable = !this.disabled();
    this.view()?.dispatch({ effects: this.editable.reconfigure(EditorView.editable.of(editable)) });
  });
  protected readonly followReadonly = effect(() => {
    const readOnly = this.readonly();
    this.view()?.dispatch({ effects: this.readOnly.reconfigure(EditorState.readOnly.of(readOnly)) });
  });
}
