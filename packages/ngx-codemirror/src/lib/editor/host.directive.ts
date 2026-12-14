import {
  DestroyRef,
  Directive,
  ElementRef,
  afterNextRender,
  booleanAttribute,
  forwardRef,
  inject,
  input,
  untracked,
  type Signal,
} from '@angular/core';
import {
  EditorState,
  Prec,
  type Extension,
  type Text,
  type TransactionSpec,
} from '@codemirror/state';
import { EditorView, type Command } from '@codemirror/view';
import { ɵCodeMirrorController } from './controller';
import { CODE_MIRROR_EDITOR, type CodeMirrorEditor } from './handle';

/**
 * Internal (`ɵ`): host directive of the components with one editor. Creates the view in the host
 * element, and is its {@link CodeMirrorEditor}.
 */
@Directive({
  exportAs: 'ngxCodeMirror',
  providers: [
    { provide: CODE_MIRROR_EDITOR, useExisting: forwardRef(() => ɵCodeMirrorHostDirective) },
  ],
  // The names go on CodeMirror's editable element: not on the host too.
  host: { '[attr.aria-label]': 'null', '[attr.aria-labelledby]': 'null' },
})
export class ɵCodeMirrorHostDirective implements CodeMirrorEditor {
  /** The user can't change the text, but can focus, select and copy it. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Name for screen readers. */
  readonly ariaLabel = input<string>(undefined, { alias: 'aria-label' });
  /** Id of the element that names the editor, for screen readers. */
  readonly ariaLabelledby = input<string>(undefined, { alias: 'aria-labelledby' });

  private readonly controller = new ɵCodeMirrorController();
  readonly view: Signal<EditorView | null> = this.controller.view;
  readonly doc: Signal<Text | undefined> = this.controller.doc;

  constructor() {
    const parent = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

    this.extension(() => (this.readonly() ? Prec.highest(EditorState.readOnly.of(true)) : []));
    this.extension(() => {
      const attributes: Record<string, string> = {};
      const label = this.ariaLabel();
      const labelledby = this.ariaLabelledby();
      if (label) attributes['aria-label'] = label;
      if (labelledby) attributes['aria-labelledby'] = labelledby;
      return EditorView.contentAttributes.of(attributes);
    });

    // After render: inputs are set, so the document and extensions are in the first state.
    afterNextRender(() =>
      this.controller.attach(new EditorView({ state: this.controller.createState(), parent })),
    );

    inject(DestroyRef).onDestroy(() => {
      const view = untracked(this.view);
      this.controller.detach();
      view?.destroy();
    });
  }

  getText(): string {
    return this.controller.getText();
  }

  open(doc: string | Text): void {
    this.controller.open(doc);
  }

  /** For `[doc]`: {@link open}, unless the text is the same. */
  load(doc: string | Text): boolean {
    return this.controller.load(doc);
  }

  /** Runs before another document opens. */
  onOpen(callback: () => void): void {
    this.controller.onOpen(callback);
  }

  /** For a form value: {@link open}, with cursor and focus kept. */
  replace(doc: string): void {
    this.controller.replace(doc);
  }

  setDoc(doc: string | Text): void {
    this.controller.setDoc(doc);
  }

  run(command: Command): boolean {
    return this.controller.run(command);
  }

  dispatch(spec: TransactionSpec | ((state: EditorState) => TransactionSpec)): void {
    this.controller.dispatch(spec);
  }

  select<T>(
    fn: (state: EditorState) => T,
    options?: { equal?: (a: T, b: T) => boolean },
  ): Signal<T | undefined> {
    return this.controller.select(fn, options);
  }

  extension(extension: Extension | (() => Extension)): void {
    this.controller.extension(extension);
  }
}
