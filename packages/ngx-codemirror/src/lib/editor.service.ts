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
  type Text,
  type TransactionSpec,
} from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { CODEMIRROR_CONFIG } from "./provider";
import { minimalChange } from "./utils";
import { CODEMIRROR_THEME, type CodeMirrorTheme, type CodeMirrorThemeState } from "./theme-contract";

/** Marks transactions from {@link CodeMirrorEditorService.setDoc}: the change came from outside the editor. */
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

/**
 * Dev-mode check after `runWithView`: the service still owns a live view, on its own state.
 * Destroyed: CodeMirror removes `view.dom`. `setState`: skips the update listener, so the
 * state signal no longer matches (every dispatch goes through the listener).
 */
function assertViewIntact(view: EditorView, state: EditorState | null): void {
  if (!view.dom.parentNode) {
    throw new Error("CodeMirrorEditorService.runWithView: fn destroyed the view. The service owns its lifecycle.");
  }
  if (view.state !== state) {
    throw new Error("CodeMirrorEditorService.runWithView: fn replaced the state (setState). Use view.dispatch().");
  }
}

/** Dev-mode check: the `current` a caller passed to `setDoc` must be the editor's text. */
function assertCurrent(current: string, view: EditorView): void {
  if (current !== view.state.doc.toString()) {
    throw new Error("CodeMirrorEditorService.setDoc: `current` is not the editor's text (stale, or the state was replaced).");
  }
}

/** Options for {@link CodeMirrorEditorService.mount}. */
export interface CodeMirrorMountOptions {
  /** Host element the editor DOM is appended to. Usually the component's own element. */
  parent: HTMLElement;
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
 * Never turns the document into a string by itself: {@link doc} is CodeMirror's `Text`.
 * Who needs a string (a `value` binding, a form) builds it, when it needs it.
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
  /**
   * The document as CodeMirror's `Text`: a tree of lines, immutable, shared between versions.
   * Reading it is O(1) and builds no string; notifies on doc changes only (not selection or scroll).
   * `undefined` before mount and after destroy.
   *
   * Cheap reads: `length`, `lines`, `line(n)`, `sliceString(from, to)`, `iter()`.
   * The whole text: `toString()`, O(n): call it when you need it (save), not per keystroke.
   */
  readonly doc: Signal<Text | undefined> = this.select((state) => state.doc);
  /** Per-editor extensions from {@link extension}, read at mount. */
  private readonly instanceExtensions = new Map<Compartment, Extension>();
  /** One service owns one editor: `mount()` may run only once. */
  private mounted = false;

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
   * then the internal theme/editable/read-only compartments and the state listener,
   * then per-editor extensions from {@link extension}.
   * Features are read once here; later config changes don't reconfigure the view.
   * The active theme is the exception: it is read now (current value) and followed afterwards.
   *
   * Call it once per service instance, in the browser, after the host renders
   * (e.g. inside `afterNextRender`). The view is destroyed with the owning injector.
   *
   * @throws Error if called more than once on the same service instance.
   *
   * @param options Host element. See {@link CodeMirrorMountOptions}.
   *
   * @example
   * ```ts
   * afterNextRender(() => editor.mount({ parent: host.nativeElement }));
   * ```
   */
  mount({ parent }: CodeMirrorMountOptions): void {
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
        EditorView.updateListener.of((update) => this.state.set(update.state)),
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
   * Runs `fn` with the `EditorView`: the escape hatch for CodeMirror's own functions and commands
   * (`undo(view)`, `acceptChunk(view)`, `openSearchPanel(view)`). Returns its result;
   * `undefined` before mount and after destroy.
   *
   * The service owns the view. `fn` must not keep it, call `destroy()` or `setState()`:
   * changes go through `view.dispatch()`. Checked in dev mode (destroy, `setState`).
   *
   * Reactive like {@link dispatch}: in an effect it reruns once mounted. `fn` itself runs
   * untracked, so signals it reads don't subscribe the caller.
   *
   * @example
   * ```ts
   * editor.runWithView((view) => acceptChunk(view));
   * const moved = editor.runWithView(goToNextChunk) ?? false;
   * ```
   */
  runWithView<R>(fn: (view: EditorView) => R): R | undefined {
    const view = this.view();
    if (!view) return undefined;
    const result = untracked(() => fn(view));
    if (typeof ngDevMode === "undefined" || ngDevMode) {
      assertViewIntact(view, untracked(this.state));
    }
    return result;
  }

  /**
   * Sets the document to `doc`, for changes coming from outside the editor (loading a file, a bound value).
   *
   * - Not added to undo history: the user can't undo past an outside value.
   * - Marked as outside (internal `External` annotation), not a user edit.
   * - Does nothing if `doc` matches the current text.
   * - A string changes only the part that differs, so cursor, decorations and incremental
   *   state survive. Comparing costs one `toString()` of the current doc, unless `current` is given.
   * - A `Text` compares structurally (`eq`, fast when it shares parts with the current doc)
   *   and replaces the whole document when different. No string built.
   *
   * Reactive: reads the internal view signal. Called inside an `effect()`, it is
   * a no-op before {@link mount}, then runs again once the view exists.
   *
   * @param doc Full new document.
   * @param current The editor's text, if the caller already has it as a string: skips the
   *   `toString()`. Must be exact (checked in dev mode). Ignored for a `Text` `doc`.
   */
  setDoc(doc: string | Text, current?: string): void {
    const view = this.view();
    if (!view) return;
    const state = view.state;
    let changes: { from: number; to: number; insert: string | Text } | null;
    if (typeof doc === "string") {
      if (current !== undefined && (typeof ngDevMode === "undefined" || ngDevMode)) {
        assertCurrent(current, view);
      }
      changes = minimalChange(current ?? state.doc.toString(), doc);
    } else {
      changes = doc.eq(state.doc) ? null : { from: 0, to: state.doc.length, insert: doc };
    }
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
