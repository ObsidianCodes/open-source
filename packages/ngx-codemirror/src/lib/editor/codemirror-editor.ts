import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { Annotation, Compartment, EditorState, Transaction } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { CODEMIRROR_CONFIG } from '../config/provide-config';
import { CODEMIRROR_FEATURES } from '../feature/feature';

/** Marks transactions that came from Angular (not the user), so they don't echo back. */
const External = Annotation.define<boolean>();

export interface CodeMirrorMountOptions {
  parent: HTMLElement;
  onDocChange: (doc: string) => void;
  onBlur: () => void;
}

/**
 * Owns one EditorView. Components (in ngx-codemirror-view, ngx-codemirror-diff)
 * provide it per instance, so all CodeMirror complexity lives here.
 *
 * Public only because sibling packages need it. Not meant for app code.
 * TODO(api): decide whether to expose it for advanced use (raw view access).
 *
 * `view` is a signal: setters read it, so effects calling them rerun after mount.
 * TODO: SSR guard, `root` for shadow DOM.
 */
@Injectable()
export class CodeMirrorEditor {
  private readonly config = inject(CODEMIRROR_CONFIG);
  private readonly features = inject(CODEMIRROR_FEATURES);
  private readonly view = signal<EditorView | null>(null);

  private readonly editable = new Compartment();
  private readonly readOnly = new Compartment();

  constructor() {
    inject(DestroyRef).onDestroy(() => this.view()?.destroy());
  }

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

  /** Replace doc from outside. No-op before mount or when unchanged. */
  setDoc(doc: string): void {
    const view = this.view();
    // TODO(perf): toString() per sync is O(n); fine for a scaffold.
    if (!view || view.state.doc.toString() === doc) return;
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: doc },
      annotations: [External.of(true), Transaction.addToHistory.of(false)],
    });
  }

  setEditable(value: boolean): void {
    this.view()?.dispatch({ effects: this.editable.reconfigure(EditorView.editable.of(value)) });
  }

  setReadOnly(value: boolean): void {
    this.view()?.dispatch({ effects: this.readOnly.reconfigure(EditorState.readOnly.of(value)) });
  }
}
