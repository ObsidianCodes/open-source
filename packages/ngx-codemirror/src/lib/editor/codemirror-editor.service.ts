import { DestroyRef, Injectable, effect, inject, signal, untracked } from "@angular/core";
import { Annotation, Compartment, EditorState, Transaction, type Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { CODEMIRROR_CONFIG } from "../config/provide-config";
import { CODEMIRROR_FEATURES } from "../feature/feature";
import {
  CODEMIRROR_ACTIVE_THEME,
  CODEMIRROR_THEME_ATTRIBUTE,
  CODEMIRROR_THEME_EXTENSIONS,
  type CodeMirrorTheme,
} from "../theme/active-theme";

/** Marks transactions that came from Angular (not the user), so they don't echo back. */
const External = Annotation.define<boolean>();

/**
 * What the active theme puts inside CodeMirror: its dark flag, the theme attribute,
 * and that mode's theme extension (none = stock CodeMirror).
 */
function themeState(theme: CodeMirrorTheme, extensions: Partial<Record<CodeMirrorTheme, Extension>>): Extension {
  return [
    EditorView.darkTheme.of(theme === "dark"),
    EditorView.editorAttributes.of({ [CODEMIRROR_THEME_ATTRIBUTE]: theme }),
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
  /** One service owns one editor: `mount()` may run only once. */
  private mounted = false;

  private readonly editable = new Compartment();
  private readonly readOnly = new Compartment();
  private readonly theme = new Compartment();

  /** Nearest theme: `withThemeExtension()`'s service, or the constant `'light'` default. */
  private readonly activeTheme = inject(CODEMIRROR_ACTIVE_THEME);
  /** Theme extension per mode: `withThemeExtension()`'s light/dark, or `{}` (stock) by default. */
  private readonly themeExtensions = inject(CODEMIRROR_THEME_EXTENSIONS);

  protected readonly onDestroy$ = inject(DestroyRef).onDestroy(() => this.view()?.destroy());

  protected readonly themeSync = effect(() => {
    const theme = this.activeTheme();
    const view = this.view();
    if (!view) return;
    view.dispatch({ effects: this.theme.reconfigure(themeState(theme, this.themeExtensions)) });
  });

  /**
   * Creates the CodeMirror `EditorView` and attaches it to `parent`.
   *
   * Extensions are assembled in this order: registered features
   * (from `provideCodeMirror<Feature>Config()`, theme included), config `extensions`,
   * then the internal theme/editable/read-only compartments and change/blur listeners.
   * Config and features are read once here; later config changes don't reconfigure the view.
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
        ...this.features.map((f) => f.extensions),
        ...this.config.extensions,
        // Current value, not the initial one: editors created after a theme change start right.
        this.theme.of(themeState(untracked(this.activeTheme), this.themeExtensions)),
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
