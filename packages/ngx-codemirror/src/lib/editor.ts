import { InjectionToken, type DestroyRef, type Signal } from "@angular/core";
import type { EditorState, Extension, Text, TransactionSpec } from "@codemirror/state";
import type { Command, EditorView } from "@codemirror/view";

/** Returned by {@link CodeMirrorEditor.extension}: controls one per-editor extension. */
export interface CodeMirrorExtensionHandle {
  /** Replaces the extension. Before the view exists: the new one is used when it's created. */
  reconfigure(extension: Extension): void;
}

/** Options for {@link CodeMirrorEditor.extension}. */
export interface CodeMirrorExtensionOptions {
  /** When it fires, the extension is removed. Default: the caller's, from its injection context. */
  destroyRef?: DestroyRef;
}

/** Options for {@link CodeMirrorEditor.select}. */
export interface CodeMirrorSelectOptions<T> {
  /** Equality of two results. Equal: the signal doesn't notify. Default `Object.is`. */
  equal?: (a: T, b: T) => boolean;
}

/**
 * One CodeMirror editor, as Angular code sees it. Implemented by the `ngxCodemirror` directive
 * (host directive of `<ngx-codemirror-editor>`, `<ngx-codemirror-field>`), which provides itself as {@link CODEMIRROR_EDITOR}.
 * Directives on the element inject that token to add behaviour (a diff, a collab session...).
 *
 * Everything reactive reads the view signal: called in an effect, it reruns once the view exists.
 */
export interface CodeMirrorEditor {
  /**
   * The view. `null` before it is created and after it is destroyed.
   * Advanced: the raw CodeMirror API. The editor owns its lifecycle: don't `destroy()` it or
   * `setState()` it, and don't keep it past the editor. Changes go through `view.dispatch()`.
   */
  readonly view: Signal<EditorView | null>;

  /**
   * The document as CodeMirror's `Text`: a tree of lines, immutable, shared between versions.
   * Reading it is O(1) and builds no string; notifies on doc changes only (not selection or scroll).
   * `undefined` without a view. Cheap reads: `length`, `lines`, `line(n)`, `sliceString(from, to)`.
   * The whole text: `toString()`, O(n): when you need it (save), not per keystroke.
   */
  readonly doc: Signal<Text | undefined>;

  /**
   * Reads the editor as a signal. `fn` reruns on every state change; the signal notifies only when
   * the result differs by `equal`. `undefined` without a view. Keep `fn` cheap.
   *
   * @example
   * ```ts
   * readonly canUndo = editor.select((state) => undoDepth(state) > 0);
   * ```
   */
  select<T>(fn: (state: EditorState) => T, options?: CodeMirrorSelectOptions<T>): Signal<T | undefined>;

  /**
   * Dispatches a transaction. No-op without a view. The function form gets the current state.
   *
   * @example
   * ```ts
   * editor.dispatch((state) => ({ effects: originalDocChangeEffect(state, changes) }));
   * ```
   */
  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void;

  /**
   * Adds an extension to this editor only (a diff's original, a collab session, a per-editor language).
   * Before the view exists it is part of the first state (no flash); after, it is appended live.
   * Lowest precedence among equals: wrap in `Prec.high()` to override features.
   * Removed when `destroyRef` fires: the caller's, by default.
   *
   * @throws Error outside an injection context when no `destroyRef` is given.
   */
  extension(extension: Extension, options?: CodeMirrorExtensionOptions): CodeMirrorExtensionHandle;

  /**
   * Sets the document, for changes from outside the editor (a file, a bound value). Not undoable,
   * not a user edit. A string changes only the part that differs (cursor and decorations survive);
   * `current`, if the caller has the editor's text as a string, skips one `toString()`. A `Text`
   * compares structurally and builds no string.
   */
  setDoc(doc: string | Text, current?: string): void;

  /**
   * Runs a CodeMirror command: `run(undo)`, `run(acceptChunk)`. Commands come from `@codemirror/*`
   * as they are. The command's result; `false` without a view.
   */
  run(command: Command): boolean;
}

/** The nearest {@link CodeMirrorEditor}: the `ngxCodemirror` directive on this element (or an ancestor). */
export const CODEMIRROR_EDITOR = new InjectionToken<CodeMirrorEditor>("CODEMIRROR_EDITOR");
