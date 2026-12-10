import { DestroyRef, Injectable, inject, signal } from "@angular/core";
import { Annotation, Compartment, EditorState, Transaction } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { CODEMIRROR_CONFIG } from "../config/provide-config";
import { CODEMIRROR_FEATURES } from "../feature/feature";

/** Marks transactions that came from Angular (not the user), so they don't echo back. */
const External = Annotation.define<boolean>();

/** Options for {@link CodeMirrorEditorService.mount}. */
export interface CodeMirrorMountOptions {
  /** Host element the editor DOM is appended to. Usually the component's own element. */
  parent: HTMLElement;
  /**
   * Called with the full document text after every user edit.
   * Not called for changes made through {@link CodeMirrorEditorService.setDoc}.
   */
  onDocChange: (doc: string) => void;
  /** Called when the editor's content element loses focus. Use it to mark a form control as touched. */
  onBlur: () => void;
}

/**
 * Owns one EditorView. Components (in ngx-codemirror-view, ngx-codemirror-diff)
 * provide it per instance, so all CodeMirror complexity lives here.
 *
 * This is a service, not a component, so it can be injected and reused.
 *
 * Public only because sibling packages need it. Not meant for app code.
 * TODO(api): decide whether to expose it for advanced use (raw view access).
 *
 * `view` is a signal: setters read it, so effects calling them rerun after mount.
 * TODO: SSR guard, `root` for shadow DOM.
 */
@Injectable()
export class CodeMirrorEditorService {
  private readonly config = inject(CODEMIRROR_CONFIG);
  private readonly features = inject(CODEMIRROR_FEATURES);
  private readonly view = signal<EditorView | null>(null);

  private readonly editable = new Compartment();
  private readonly readOnly = new Compartment();

  protected readonly onDestroy$ = inject(DestroyRef).onDestroy(() => this.view()?.destroy());

  /**
   * Creates the CodeMirror `EditorView` and attaches it to `parent`.
   *
   * Extensions are assembled in this order: config theme, registered features
   * (from `provideCodeMirror<Feature>Config()`), config `extensions`, then the
   * internal editable/read-only compartments and change/blur listeners.
   * Config and features are read once here; later config changes don't reconfigure the view.
   *
   * Call it once per service instance, in the browser, after the host renders
   * (e.g. inside `afterNextRender`). Calling it again creates a second view
   * without destroying the first. The view is destroyed with the owning injector.
   *
   * @param options Host element and callbacks. See {@link CodeMirrorMountOptions}.
   *
   * @example
   * ```ts
   * afterNextRender(() =>
   *   editor.mount({
   *     parent: host.nativeElement,
   *     onDocChange: (doc) => value.set(doc),
   *     onBlur: () => touch.emit(),
   *   }),
   * );
   * ```
   */
  mount({ parent, onDocChange, onBlur }: CodeMirrorMountOptions): void {
    const state = EditorState.create({
      extensions: [
        this.config.theme,
        ...this.features.map((f) => f.extensions),
        ...this.config.extensions,
        this.editable.of([]),
        this.readOnly.of([]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !update.transactions.some((tr) => tr.annotation(External))) {
            onDocChange(update.state.doc.toString());
          }
        }),
        EditorView.domEventHandlers({ blur: () => onBlur() }),
      ],
    });
    this.view.set(new EditorView({ state, parent }));
  }

  /**
   * Replaces the whole document with `doc`, for changes coming from outside the editor.
   *
   * - Does not trigger `onDocChange`, so a two-way binding doesn't echo back.
   * - Is not added to undo history: the user can't undo past an external value.
   * - Does nothing if `doc` matches the current text.
   *
   * Reactive: reads the internal view signal. Called inside an `effect()`, it is
   * a no-op before {@link mount}, then runs again once the view exists.
   *
   * @param doc Full new document text.
   */
  setDoc(doc: string): void {
    const view = this.view();
    // TODO(perf): toString() per sync is O(n); fine for a scaffold.
    if (!view || view.state.doc.toString() === doc) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: doc },
      annotations: [External.of(true), Transaction.addToHistory.of(false)],
    });
  }

  /**
   * Turns editing in the editor's content element on or off (CodeMirror `EditorView.editable`).
   * When `false` the content loses `contenteditable`: no focus, no caret, no typing.
   * Text is still selectable as plain page text. Use it for a disabled state.
   * Doesn't block programmatic changes such as {@link setDoc}.
   *
   * Reactive like {@link setDoc}: no-op before {@link mount}, reruns in an effect once mounted.
   *
   * @param value `true` to allow editing, `false` to disable it.
   */
  setEditable(value: boolean): void {
    this.view()?.dispatch({ effects: this.editable.reconfigure(EditorView.editable.of(value)) });
  }

  /**
   * Blocks or allows document changes from the user (CodeMirror `EditorState.readOnly`).
   * Unlike {@link setEditable}, the content stays focusable and selectable, so users can still copy.
   *
   * Reactive like {@link setDoc}: no-op before {@link mount}, reruns in an effect once mounted.
   *
   * @param value `true` to make the document read-only.
   */
  setReadOnly(value: boolean): void {
    this.view()?.dispatch({ effects: this.readOnly.reconfigure(EditorState.readOnly.of(value)) });
  }
}
