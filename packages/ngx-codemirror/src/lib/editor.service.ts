import {
  DestroyRef,
  Injectable,
  assertInInjectionContext,
  computed,
  effect,
  inject,
  signal,
  untracked,
  type Signal,
} from "@angular/core";
import {
  Annotation,
  Compartment,
  EditorState,
  StateEffect,
  Transaction,
  type Extension,
  type TransactionSpec,
} from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { CODEMIRROR_CONFIG } from "./provider";
import { CODEMIRROR_THEME, type CodeMirrorTheme, type CodeMirrorThemeState } from "./theme-contract";

/** Marks transactions that came from Angular (not the user), so they don't echo back. */
const External = Annotation.define<boolean>();

/** Attribute set on `.cm-editor` with the active theme. */
const THEME_ATTRIBUTE = "data-ngx-cm-theme";

/**
 * What the active theme puts inside CodeMirror: its dark flag, the theme attribute,
 * and that mode's theme extension (none = stock CodeMirror).
 */
function themeExtensions(theme: CodeMirrorTheme, { extensions }: CodeMirrorThemeState): Extension {
  return [
    EditorView.darkTheme.of(theme === "dark"),
    EditorView.editorAttributes.of({ [THEME_ATTRIBUTE]: theme }),
    extensions[theme] ?? [],
  ];
}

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

/** Returned by {@link CodeMirrorEditorService["extension"]}: controls one per-editor extension. */
export interface CodeMirrorExtensionHandle {
  /** Replaces the extension. Before mount: the new one is used at mount. */
  reconfigure(extension: Extension): void;
}

/** Options for {@link CodeMirrorEditorService.extension}. */
export interface CodeMirrorExtensionOptions {
  /** When it fires, the extension is removed. Default: the caller's, from its injection context. */
  destroyRef?: DestroyRef;
}

/** Options for {@link CodeMirrorEditorService.select}. */
export interface CodeMirrorSelectOptions<T> {
  /** Equality of two results. Equal: the signal doesn't notify. Default `Object.is`. */
  equal?: (a: T, b: T) => boolean;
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
  /** Nearest theme: `withThemeExtension()`'s, or the constant `'light'` default. */
  private readonly themeState = inject(CODEMIRROR_THEME);
  private readonly view = signal<EditorView | null>(null);
  /** One service owns one editor: `mount()` may run only once. */
  private mounted = false;

  private readonly editable = new Compartment();
  private readonly readOnly = new Compartment();
  private readonly theme = new Compartment();

  protected readonly onDestroy$ = inject(DestroyRef).onDestroy(() => this.view()?.destroy());

  protected readonly themeSync = effect(() => {
    const theme = this.themeState.active();
    const view = this.view();
    if (!view) return;
    view.dispatch({ effects: this.theme.reconfigure(themeExtensions(theme, this.themeState)) });
  });

  /**
   * Creates the CodeMirror `EditorView` and attaches it to `parent`.
   *
   * Extensions are assembled in this order: registered features
   * (core config facets and every `with*()`),
   * then the internal theme/editable/read-only compartments and change/blur listeners.
   * Features are read once here; later config changes don't reconfigure the view.
   * The active theme is the exception: it is read now (current value) and followed afterwards.
   *
   * Call it once per service instance, in the browser, after the host renders
   * (e.g. inside `afterNextRender`). The view is destroyed with the owning injector.
   *
   * @throws Error if called more than once on the same service instance.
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
    if (this.mounted) {
      throw new Error(
        "CodeMirrorEditorService.mount() called twice. One service instance owns one editor.",
      );
    }
    this.mounted = true;
    const state = EditorState.create({
      extensions: [
        ...this.config.features.map((f) => f.extensions),
        // Current value, not the initial one: editors created after a theme change start right.
        this.theme.of(themeExtensions(untracked(this.themeState.active), this.themeState)),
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
