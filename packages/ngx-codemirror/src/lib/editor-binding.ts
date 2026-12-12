import { assertInInjectionContext, computed, inject, DestroyRef, linkedSignal, signal, untracked, type Signal } from "@angular/core";
import { Compartment, StateEffect, type EditorState, type Extension, type Text, type TransactionSpec } from "@codemirror/state";
import { EditorView, type Command } from "@codemirror/view";
import type { CodeMirrorEditor, CodeMirrorExtensionHandle, CodeMirrorExtensionOptions, CodeMirrorSelectOptions } from "./editor";
import { ɵsetDoc } from "./editor-setup";

/**
 * Internal (`ɵ`): {@link CodeMirrorEditor} over one view its owner creates and destroys.
 * Owners: `ngxCodemirror` (creates the view in its host), the split diff (one per `MergeView` side).
 * Not public API.
 *
 * The owner: puts {@link extensions} in the view's first state, then {@link attach}es the view;
 * {@link detach}es it when destroyed. No DI: per-editor extensions take the caller's `DestroyRef`.
 */
export class ɵCodeMirrorEditorBinding implements CodeMirrorEditor {
  private readonly currentView = signal<EditorView | null>(null);
  /** See {@link CodeMirrorEditor.view}. */
  readonly view: Signal<EditorView | null> = this.currentView.asReadonly();
  /** Latest editor state: the view's when it changes, then every update's. `null` without a view. */
  private readonly state = linkedSignal(() => this.view()?.state ?? null);
  /** See {@link CodeMirrorEditor.doc}. */
  readonly doc: Signal<Text | undefined> = this.select((state) => state.doc);
  /** Per-editor extensions added before the view's first state: part of it. */
  private readonly pending = new Map<Compartment, Extension>();
  /** {@link extensions} ran: later ones are appended live. */
  private started = false;

  /**
   * For the view's first state: per-editor extensions added so far (lowest precedence among equals,
   * like ones appended later), and the listener the signals read. Call once.
   */
  extensions(): Extension {
    this.started = true;
    const extensions = [
      EditorView.updateListener.of((update) => this.state.set(update.state)),
      [...this.pending].map(([compartment, extension]) => compartment.of(extension)),
    ];
    this.pending.clear();
    return extensions;
  }

  /** The view created from a state with {@link extensions}. */
  attach(view: EditorView): void {
    this.currentView.set(view);
  }

  /** The owner destroyed the view. */
  detach(): void {
    this.currentView.set(null);
  }

  /** See {@link CodeMirrorEditor.select}. */
  select<T>(fn: (state: EditorState) => T, { equal = Object.is }: CodeMirrorSelectOptions<T> = {}): Signal<T | undefined> {
    return computed(
      () => {
        const state = this.state();
        return state ? fn(state) : undefined;
      },
      { equal: (a, b) => (a === undefined || b === undefined ? a === b : equal(a, b)) },
    );
  }

  /** See {@link CodeMirrorEditor.dispatch}. */
  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void {
    const view = this.view();
    if (!view) return;
    view.dispatch(typeof spec === "function" ? spec(view.state) : spec);
  }

  /** See {@link CodeMirrorEditor.extension}. */
  extension(extension: Extension, options: CodeMirrorExtensionOptions = {}): CodeMirrorExtensionHandle {
    if (!options.destroyRef) {
      assertInInjectionContext(this.extension);
    }
    const destroyRef = options.destroyRef ?? inject(DestroyRef);
    const compartment = new Compartment();
    const view = untracked(this.view);
    if (view) {
      view.dispatch({ effects: StateEffect.appendConfig.of(compartment.of(extension)) });
    } else if (!this.started) {
      this.pending.set(compartment, extension);
    }

    const reconfigure = (next: Extension): void => {
      const current = untracked(this.view);
      if (current) {
        current.dispatch({ effects: compartment.reconfigure(next) });
      } else if (this.pending.has(compartment)) {
        this.pending.set(compartment, next);
      }
    };
    destroyRef.onDestroy(() => {
      this.pending.delete(compartment);
      reconfigure([]);
    });
    return { reconfigure };
  }

  /** See {@link CodeMirrorEditor.setDoc}. Reactive: in an effect, a no-op without a view, then reruns once there is one. */
  setDoc(doc: string | Text, current?: string): void {
    const view = this.view();
    if (view) ɵsetDoc(view, doc, current);
  }

  /** See {@link CodeMirrorEditor.run}. Runs untracked: signals the command reads don't subscribe the caller. */
  run(command: Command): boolean {
    const view = this.view();
    return view ? untracked(() => command(view)) : false;
  }
}
