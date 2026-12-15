import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  output,
  untracked,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { EditorState, Prec } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { ɵCodeMirrorHostDirective } from '@obsidiancodes/ngx-codemirror';

/**
 * A CodeMirror editor as a form control: its value is a string, kept live. For signal forms
 * (`[formField]`), or on its own with `[(value)]`.
 *
 * It builds that string on every edit: for large documents use `<ngx-code-mirror-editor>`.
 * To write to the form less often, use the form's `debounce()`.
 *
 * Give it a name with `aria-label` or `aria-labelledby`: `<label for>` doesn't reach CodeMirror.
 *
 * @example
 * ```html
 * <ngx-code-mirror-field [formField]="form.query" aria-label="Query" />
 * ```
 */
@Component({
  selector: 'ngx-code-mirror-field',
  hostDirectives: [
    { directive: ɵCodeMirrorHostDirective, inputs: ['readonly', 'aria-label', 'aria-labelledby'] },
  ],
  template: '',
  // CodeMirror makes its DOM outside Angular: emulated styles don't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-code-mirror-field {
      display: block;
    }
    ngx-code-mirror-field > .cm-editor {
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(focusout)': 'onFocusOut($event)' },
})
export class NgxCodeMirrorField implements FormValueControl<string> {
  private readonly host = inject(ɵCodeMirrorHostDirective);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  /** The text. Set from outside (loaded, reset), it replaces the editor's: undo history starts over, the cursor stays. */
  readonly value = model('');
  /** No editing and no focus. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Announced by screen readers. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Announced by screen readers. */
  readonly required = input(false, { transform: booleanAttribute });
  /** The user left the field. */
  readonly touch = output<void>();

  /** The value the editor has: what it was given, or what it last wrote. */
  private current = '';

  constructor() {
    this.host.extension(
      EditorView.updateListener.of((update) => {
        // Not called for `replace()`: every change here is an edit.
        if (!update.docChanged) return;
        this.current = update.state.sliceDoc();
        this.value.set(this.current);
      }),
    );
    this.host.extension(() =>
      this.disabled()
        ? Prec.highest([EditorView.editable.of(false), EditorState.readOnly.of(true)])
        : [],
    );
    this.host.extension(() => {
      const attributes: Record<string, string> = {};
      if (this.disabled()) attributes['aria-disabled'] = 'true';
      if (this.invalid()) attributes['aria-invalid'] = 'true';
      if (this.required()) attributes['aria-required'] = 'true';
      return EditorView.contentAttributes.of(attributes);
    });

    effect(() => {
      const value = this.value();
      untracked(() => {
        if (value === this.current) return;
        this.current = value;
        this.host.replace(value);
      });
    });
  }

  /** Puts the cursor in the editor. Called by signal forms too. */
  focus(): void {
    untracked(this.host.view)?.focus();
  }

  /** Moving to a panel of this editor isn't leaving it. */
  protected onFocusOut(event: FocusEvent): void {
    if (!this.element.contains(event.relatedTarget as Node | null)) this.touch.emit();
  }
}
