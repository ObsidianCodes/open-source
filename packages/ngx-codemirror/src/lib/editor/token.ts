import { InjectionToken, type Signal } from '@angular/core';
import type { EditorState, Extension, Text, TransactionSpec } from '@codemirror/state';
import type { Command, EditorView } from '@codemirror/view';

/**
 * One CodeMirror editor, as Angular code sees it. In a template: `#editor="ngxCodeMirror"`.
 * In a class: `viewChild(CODE_MIRROR_EDITOR)`. In a directive on the editor: `inject(CODE_MIRROR_EDITOR)`.
 */
export interface CodeMirrorEditor {
  /** The text as a string. Built on each call: call it when you need it (save), not per keystroke. */
  getText(): string;

  /** Opens another document: undo history, cursor and folds start over. */
  open(doc: string | Text): void;

  /**
   * New text for the same document, changed outside the editor (formatted, reloaded). Only the part
   * that differs changes, so cursor, folds and undo history stay. The change itself can't be undone.
   */
  setDoc(doc: string | Text): void;

  /** Runs a CodeMirror command: `run(undo)`. The command's result; `false` before the editor renders. */
  run(command: Command): boolean;

  /** Dispatches a transaction. Nothing before the editor renders. */
  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void;

  /** The document as CodeMirror's `Text`: builds no string. `undefined` before the editor renders. */
  readonly doc: Signal<Text | undefined>;

  /**
   * Reads the editor's state as a signal: `select((state) => undoDepth(state) > 0)`.
   * `fn` runs on every state change, so keep it cheap. `undefined` before the editor renders.
   */
  select<T>(
    fn: (state: EditorState) => T,
    options?: { equal?: (a: T, b: T) => boolean },
  ): Signal<T | undefined>;

  /**
   * Advanced: the raw `EditorView`. `null` before the editor renders and after it is destroyed.
   * The component owns it: don't `destroy()` or `setState()` it.
   */
  readonly view: Signal<EditorView | null>;

  /**
   * For directives on the editor: adds an extension to this editor only, ahead of the configured
   * ones. Call it in an injection context: the extension goes when the caller is destroyed.
   * A function is tracked: when a signal it reads changes, its new extension replaces the old one.
   */
  extension(extension: Extension | (() => Extension)): void;
}

/** The nearest editor. */
export const CODE_MIRROR_EDITOR = new InjectionToken<CodeMirrorEditor>('CODE_MIRROR_EDITOR');
