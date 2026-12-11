import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  assertInInjectionContext,
  booleanAttribute,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  linkedSignal,
  signal,
  untracked,
  type Signal,
} from '@angular/core';
import { Compartment, EditorState, StateEffect, type Extension, type Text, type TransactionSpec } from '@codemirror/state';
import { EditorView, type Command } from '@codemirror/view';
import {
  CODEMIRROR_EDITOR,
  ɵinjectCodeMirrorSetup,
  ɵsetDoc,
  type CodeMirrorEditor,
  type CodeMirrorExtensionHandle,
  type CodeMirrorExtensionOptions,
  type CodeMirrorSelectOptions,
} from '@obsidiancodes/ngx-codemirror';

/**
 * A CodeMirror editor in its host element: creates its view after render (nearest config, features
 * and theme, followed live), destroys it with the host, follows `disabled` / `readonly`, and provides
 * itself as `CODEMIRROR_EDITOR` for feature directives on the element.
 *
 * The editor components apply it as a host directive (`<ngx-codemirror-editor>`, `<ngx-codemirror-field>`);
 * it also works on its own element: `<div ngxCodemirror></div>`.
 *
 * Never turns the document into a string by itself: {@link doc} is CodeMirror's `Text`.
 * TODO: SSR guard, `root` for shadow DOM.
 *
 * Usage:
 *   <ngx-codemirror-editor #editor="ngxCodemirror" />
 *   editor.run(undo); editor.getText();
 */
@Directive({
  selector: '[ngxCodemirror]',
  exportAs: 'ngxCodemirror',
  host: { '[class]': 'hostClass()' },
  providers: [{ provide: CODEMIRROR_EDITOR, useExisting: forwardRef(() => NgxCodemirrorDirective) }],
})
export class NgxCodemirrorDirective implements CodeMirrorEditor {
  /** No editing: no focus, no caret (CodeMirror `EditorView.editable`). Text still selectable as page text. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** No user changes; still focusable and selectable, so users can copy (CodeMirror `EditorState.readOnly`). */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Classes for the host element. */
  readonly hostClass = input('', { alias: 'class' });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly currentView = signal<EditorView | null>(null);

  /**
   * The CodeMirror view in the host. `null` before it renders and after destroy.
   *
   * Advanced: the raw CodeMirror API, for what no input or `run()` covers (`coordsAtPos`, `focus()`, `hasFocus`).
   * Unsafe if misused: the directive owns its lifecycle. Don't `destroy()` it or `setState()` it,
   * and don't keep it past the host. Changes go through `view.dispatch()`.
   */
  readonly view: Signal<EditorView | null> = this.currentView.asReadonly();

  /** Latest editor state: the view's when it changes, then every update's. `null` without a view. */
  private readonly state = linkedSignal(() => this.view()?.state ?? null);

  /**
   * The document as CodeMirror's `Text`, O(1) per read. `undefined` before render.
   * Cheap: `length`, `lines`, `line(n)`, `sliceString()`. The whole text: `toString()`, when you need it.
   */
  readonly doc: Signal<Text | undefined> = this.select((state) => state.doc);

  /** Config, features and live theme for this view. */
  private readonly setup = ɵinjectCodeMirrorSetup(() => {
    const view = this.view();
    return view ? [view] : [];
  });
  private readonly editable = new Compartment();
  private readonly readOnly = new Compartment();
  /** Per-editor extensions from {@link extension} added before the view exists: part of its first state. */
  private readonly instanceExtensions = new Map<Compartment, Extension>();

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
    view.dispatch(typeof spec === 'function' ? spec(view.state) : spec);
  }

  /** See {@link CodeMirrorEditor.extension}. Called by directives on this element, in their injection context. */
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
      } else if (this.instanceExtensions.has(compartment)) {
        this.instanceExtensions.set(compartment, next);
      }
    };
    destroyRef.onDestroy(() => {
      this.instanceExtensions.delete(compartment);
      reconfigure([]);
    });
    return { reconfigure };
  }

  /** See {@link CodeMirrorEditor.setDoc}. Reactive: in an effect, a no-op without a view, then reruns once there is one. */
  setDoc(doc: string | Text, current?: string): void {
    const view = this.view();
    if (view) ɵsetDoc(view, doc, current);
  }

  /**
   * Runs a CodeMirror command: `editor.run(undo)`, `editor.run(acceptChunk)`. Commands come from
   * `@codemirror/*` as they are. The command's result; `false` before the view exists.
   * Runs untracked: signals the command reads don't subscribe the caller.
   */
  run(command: Command): boolean {
    const view = this.view();
    return view ? untracked(() => command(view)) : false;
  }

  /** The whole text as a string: one `toString()`, O(n). Call it when you need it (save), not per keystroke. */
  getText(): string {
    return untracked(this.doc)?.toString() ?? '';
  }

  /**
   * Creates the view, after the host renders. Extensions, in order: features and theme, the
   * editable / read-only compartments and the state listener, then per-editor extensions
   * ({@link extension}; ones added later are appended, same precedence).
   */
  protected readonly mountView = afterNextRender(() => {
    const state = EditorState.create({
      extensions: [
        this.setup(),
        this.editable.of([]),
        this.readOnly.of([]),
        EditorView.updateListener.of((update) => this.state.set(update.state)),
        [...this.instanceExtensions].map(([compartment, extension]) => compartment.of(extension)),
      ],
    });
    this.instanceExtensions.clear();
    this.currentView.set(new EditorView({ state, parent: this.host }));
  });

  protected readonly destroyView = inject(DestroyRef).onDestroy(() => {
    untracked(this.currentView)?.destroy();
    this.currentView.set(null);
  });

  // Each also tracks the view, so it reruns once there is one.
  protected readonly followDisabled = effect(() => {
    const editable = !this.disabled();
    this.view()?.dispatch({ effects: this.editable.reconfigure(EditorView.editable.of(editable)) });
  });
  protected readonly followReadonly = effect(() => {
    const readOnly = this.readonly();
    this.view()?.dispatch({ effects: this.readOnly.reconfigure(EditorState.readOnly.of(readOnly)) });
  });
}
