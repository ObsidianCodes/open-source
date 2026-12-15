import {
  DestroyRef,
  assertInInjectionContext,
  afterRenderEffect,
  computed,
  inject,
  linkedSignal,
  signal,
  untracked,
  type Signal,
} from '@angular/core';
import {
  Compartment,
  EditorState,
  Transaction,
  type ChangeSet,
  type EditorSelection,
  type EditorStateConfig,
  type Extension,
  type Text,
  type TransactionSpec,
} from '@codemirror/state';
import { EditorView, type Command } from '@codemirror/view';
import { injectConfiguredExtensions } from '../config/resolve';
import type { CodeMirrorEditor } from './token';
import { minimalChange } from './minimal-change';

/**
 * Internal (`ɵ`): {@link CodeMirrorEditor} over a view its owner creates and destroys.
 * Create it in the owner's injection context.
 *
 * All extensions are one list in one compartment. A change sends the whole list again: CodeMirror
 * keeps the state of every extension that is still the same object.
 */
export class ɵCodeMirrorController implements CodeMirrorEditor {
  private readonly currentView = signal<EditorView | null>(null);
  readonly view = this.currentView.asReadonly();
  private readonly state = linkedSignal(() => this.view()?.state ?? null);
  readonly doc = this.select((state) => state.doc);

  private readonly compartment = new Compartment();
  private readonly configured = injectConfiguredExtensions();
  /** From {@link extension}, in call order. */
  private readonly added = signal<readonly Signal<Extension>[]>([]);
  /** First wins in CodeMirror: this editor's own, then the configured ones (nearest level first). */
  private readonly extensions = computed((): readonly Extension[] =>
    [...this.added(), ...this.configured].map((extension) => extension()),
  );
  /** What the view has. */
  private applied: readonly Extension[] = [];
  /** Document of the first state, until there is one. */
  private initialDoc: string | Text = '';
  private readonly beforeOpen: (() => void)[] = [];

  /**
   * @param openInView How the rendered editor opens a document, when a fresh state in the same view
   *   isn't enough (a side of a `MergeView`).
   */
  constructor(private readonly openInView?: (doc: string | Text) => void) {
    // After render: directives that add extensions have their inputs.
    afterRenderEffect({
      write: () => {
        const extensions = this.extensions();
        const view = this.view();
        if (!view || extensions === this.applied) return;
        this.applied = extensions;
        untracked(() =>
          ɵdescribeConflict(() =>
            view.dispatch({ effects: this.compartment.reconfigure(extensions) }),
          ),
        );
      },
    });
  }

  /** A first or fresh state: nothing carried over. */
  createState(doc?: string | Text, selection?: EditorSelection): EditorState {
    return ɵdescribeConflict(() => EditorState.create({ ...this.stateConfig(doc), selection }));
  }

  /** What {@link createState} uses, for owners that don't create the state themselves. */
  stateConfig(doc: string | Text = this.initialDoc): EditorStateConfig {
    this.applied = untracked(this.extensions);
    return {
      doc,
      extensions: [
        EditorView.updateListener.of((update) => this.state.set(update.state)),
        this.compartment.of(this.applied),
      ],
    };
  }

  /** Runs before another document opens, so its extensions can start from new values. */
  onOpen(callback: () => void): void {
    this.beforeOpen.push(callback);
  }

  /** The view made from {@link createState}. */
  attach(view: EditorView): void {
    this.currentView.set(view);
  }

  /** The owner destroys the view. */
  detach(): void {
    this.currentView.set(null);
  }

  getText(): string {
    const state = untracked(this.state);
    // sliceDoc: lines joined with the configured separator.
    return state ? state.sliceDoc() : this.initialDoc.toString();
  }

  open(doc: string | Text): void {
    for (const callback of this.beforeOpen) callback();
    const view = untracked(this.view);
    if (!view) {
      this.initialDoc = doc;
    } else if (this.openInView) {
      this.openInView(doc);
    } else {
      this.replaceState(view, this.createState(doc));
    }
  }

  /**
   * {@link open}, with the cursor kept where the text around it is the same: a form value set from
   * outside. Focus stays too.
   */
  replace(doc: string): void {
    const view = untracked(this.view);
    if (!view) {
      this.initialDoc = doc;
      return;
    }
    const selection = view.state.selection.map(changesTo(view.state, doc));
    this.replaceState(view, this.createState(doc, selection));
  }

  private replaceState(view: EditorView, state: EditorState): void {
    view.setState(state);
    // setState() calls no update listener.
    this.state.set(view.state);
  }

  /**
   * {@link open}, unless the editor has this text already: a saved text coming back resets nothing.
   * Whether it opened it.
   */
  load(doc: string | Text): boolean {
    const state = untracked(this.state);
    if (state && (typeof doc === 'string' ? state.toText(doc) : doc).eq(state.doc)) return false;
    this.open(doc);
    return true;
  }

  setDoc(doc: string | Text): void {
    const view = untracked(this.view);
    if (!view) {
      this.initialDoc = doc;
      return;
    }
    const { state } = view;
    const changes = changesTo(state, doc);
    if (changes.empty) return;
    view.dispatch({
      changes,
      annotations: [Transaction.addToHistory.of(false), Transaction.remote.of(true)],
    });
  }

  run(command: Command): boolean {
    const view = untracked(this.view);
    return view ? untracked(() => command(view)) : false;
  }

  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void {
    const view = untracked(this.view);
    if (view) untracked(() => view.dispatch(typeof spec === 'function' ? spec(view.state) : spec));
  }

  select<T>(
    fn: (state: EditorState) => T,
    { equal = Object.is }: { equal?: (a: T, b: T) => boolean } = {},
  ): Signal<T | undefined> {
    return computed(
      () => {
        const state = this.state();
        return state ? fn(state) : undefined;
      },
      { equal: (a, b) => (a === undefined || b === undefined ? a === b : equal(a, b)) },
    );
  }

  extension(extension: Extension | (() => Extension)): void {
    assertInInjectionContext(this.extension);
    const entry = computed(typeof extension === 'function' ? extension : () => extension);
    // Untracked: directives call this while a template is being created.
    untracked(() => this.added.update((added) => [...added, entry]));
    inject(DestroyRef).onDestroy(() =>
      untracked(() => this.added.update((added) => added.filter((other) => other !== entry))),
    );
  }
}

/** The smallest change from the state's document to `doc`. */
function changesTo(state: EditorState, doc: string | Text): ChangeSet {
  const next = typeof doc === 'string' ? state.toText(doc) : doc;
  if (next.eq(state.doc)) return state.changes();
  // Joined with "\n" on both sides, whatever the separator: offsets are CodeMirror's.
  const change = minimalChange(state.doc.toString(), next.toString());
  if (!change) return state.changes();
  const { from, to, insert } = change;
  return state.changes({ from, to, insert: next.slice(from, from + insert.length) });
}

/** Adds the way out to CodeMirror's "Config merge conflict" error. */
export function ɵdescribeConflict<T>(configure: () => T): T {
  try {
    return configure();
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('Config merge conflict')) {
      throw new Error(
        `ngx-codemirror: the same extension is configured twice with different options (${error.message}). ` +
          'List it as an InjectionToken in withExtensions(), and provide that token again where it should differ.',
        { cause: error },
      );
    }
    throw error;
  }
}
