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
import { minimalChange } from "./utils";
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

/** Dev-mode check: `lastDoc` must match the editor. Breaks if the view's state was replaced (`setState`). */
function assertLastDoc(lastDoc: string, view: EditorView): void {
  if (lastDoc !== view.state.doc.toString()) {
    throw new Error("CodeMirrorEditorService: the editor's text changed without a transaction (setState?).");
  }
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
  /** Latest editor state. Set at mount and on every update; `null` before mount and after destroy. */
  private readonly state = signal<EditorState | null>(null);
  /** Per-editor extensions from {@link extension}, read at mount. */
  private readonly instanceExtensions = new Map<Compartment, Extension>();
  /** One service owns one editor: `mount()` may run only once. */
  private mounted = false;
  /**
   * The editor's text, kept in step by the update listener and {@link setDoc}, so they never
   * rebuild it with `doc.toString()` just to compare. Same string object `onDocChange` emitted:
   * the two-way echo (`value` back into `setDoc`) is caught by `===` in O(1).
   * The initial state is empty.
   */
  private lastDoc = "";

  private readonly editable = new Compartment();
  private readonly readOnly = new Compartment();
  private readonly theme = new Compartment();

  // Reset to null so late callers (other DestroyRef callbacks, effects) see "not mounted".
  protected readonly onDestroy$ = inject(DestroyRef).onDestroy(() => {
    this.view()?.destroy();
    this.view.set(null);
    this.state.set(null);
  });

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
          this.state.set(update.state);
          if (!update.docChanged) return;
          // Only setDoc's changes: it already set lastDoc, and the change came from Angular.
          if (update.transactions.every((tr) => !tr.docChanged || tr.annotation(External))) return;
          this.lastDoc = update.state.doc.toString();
          onDocChange(this.lastDoc);
        }),
        EditorView.domEventHandlers({ blur: () => onBlur() }),
        // Last, like extensions appended after mount: same precedence either way.
        [...this.instanceExtensions].map(([compartment, extension]) => compartment.of(extension)),
      ],
    });
    this.instanceExtensions.clear();
    this.state.set(state);
    this.view.set(new EditorView({ state, parent }));
  }

  /**
   * Adds an extension to this editor only, for what belongs to one instance
   * (a diff's original, a collab session, a per-editor language).
   * Before mount it is part of the first state (no flash); after mount it is appended live.
   *
   * Goes after every other extension, so it has the lowest precedence among equals.
   * To override features, wrap it in `Prec.high()`.
   *
   * Removed when `destroyRef` fires: the caller's, by default.
   *
   * @throws Error outside an injection context when no `destroyRef` is given.
   *
   * @example
   * ```ts
   * // In a directive on <ngx-codemirror>: shares the component's service.
   * const handle = inject(CodeMirrorEditorService).extension(unifiedMergeView({ original }));
   * effect(() => handle.reconfigure(unifiedMergeView({ original, gutter: this.gutter() })));
   * ```
   */
  extension(extension: Extension, options: CodeMirrorExtensionOptions = {}): CodeMirrorExtensionHandle {
    if (!options.destroyRef) {
      assertInInjectionContext(this.extension);
    }
    const destroyRef = options.destroyRef ?? inject(DestroyRef);
    const compartment = new Compartment();
    const view = untracked(this.view);
    if (view) {
      view.dispatch({ effects: StateEffect.appendConfig.of(compartment.of(extension)) });
    } else {
      this.instanceExtensions.set(compartment, extension);
    }

    const reconfigure = (next: Extension): void => {
      const current = untracked(this.view);
      if (current) {
        current.dispatch({ effects: compartment.reconfigure(next) });
      } else if (!this.mounted) {
        this.instanceExtensions.set(compartment, next);
      }
    };
    destroyRef.onDestroy(() => {
      this.instanceExtensions.delete(compartment);
      reconfigure([]);
    });
    return { reconfigure };
  }

  /**
   * Dispatches a transaction to the editor. No-op before mount and after destroy.
   * The function form gets the current state, for specs built from it
   * (`receiveUpdates(state, ...)`, `originalDocChangeEffect(state, ...)`).
   *
   * Reactive like {@link setDoc}: reads the internal view signal, so in an effect it reruns once mounted.
   *
   * @example
   * ```ts
   * editor.dispatch({ selection: { anchor: 0 } });
   * editor.dispatch((state) => ({ effects: originalDocChangeEffect(state, changes) }));
   * ```
   */
  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void {
    const view = this.view();
    if (!view) return;
    view.dispatch(typeof spec === "function" ? spec(view.state) : spec);
  }

  /**
   * Reads the editor as a signal. `fn` reruns on every state change (each transaction);
   * the signal notifies only when the result differs by `equal`.
   * `undefined` before mount and after destroy.
   *
   * Keep `fn` cheap: it runs per transaction while read.
   *
   * @example
   * ```ts
   * readonly canUndo = editor.select((state) => undoDepth(state) > 0);
   * readonly chunks = editor.select((state) => getChunks(state)?.chunks ?? []);
   * ```
   */
  select<T>(fn: (state: EditorState) => T, { equal = Object.is }: CodeMirrorSelectOptions<T> = {}): Signal<T | undefined> {
    return computed(
      () => {
        const state = this.state();
        return state ? fn(state) : undefined;
      },
      { equal: (a, b) => (a === undefined || b === undefined ? a === b : equal(a, b)) },
    );
  }

  /**
   * Sets the document to `doc`, for changes coming from outside the editor.
   *
   * - Does not trigger `onDocChange`, so a two-way binding doesn't echo back.
   * - Is not added to undo history: the user can't undo past an external value.
   * - Does nothing if `doc` matches the current text. The echo of the last emitted value is caught in O(1).
   * - Changes only the part that differs, so cursor, decorations and incremental state survive.
   *
   * Reactive: reads the internal view signal. Called inside an `effect()`, it is
   * a no-op before {@link mount}, then runs again once the view exists.
   *
   * @param doc Full new document text.
   */
  setDoc(doc: string): void {
    const view = this.view();
    if (!view || doc === this.lastDoc) return;
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      assertLastDoc(this.lastDoc, view);
    }
    const changes = minimalChange(this.lastDoc, doc);
    this.lastDoc = doc;
    if (!changes) return;
    view.dispatch({
      changes,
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
