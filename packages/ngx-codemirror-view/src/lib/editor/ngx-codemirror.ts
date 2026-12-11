import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  ViewEncapsulation,
  afterNextRender,
  booleanAttribute,
  effect,
  inject,
  input,
  model,
  output,
} from '@angular/core';
import type { FormValueControl } from '@angular/forms/signals';
import { CodeMirrorEditorService } from '@obsidiancodes/ngx-codemirror';

/**
 * Barebone CodeMirror editor. Its only job: two-way `value`.
 * Behaviour/look comes from `provideCodeMirrorConfig()` + feature providers.
 *
 * Usage:
 *   <ngx-codemirror [(value)]="code" />
 *   <ngx-codemirror [formField]="form.code" />   (signal forms)
 *   <ngx-codemirror class="h-64" />              (host class)
 */
@Component({
  selector: 'ngx-codemirror',
  template: '',
  // CodeMirror builds its DOM outside Angular, so emulated styles can't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-codemirror {
      display: block;
    }
    ngx-codemirror .cm-editor {
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [CodeMirrorEditorService],
  host: { '[class]': 'hostClass()' },
})
export class NgxCodemirror implements FormValueControl<string> {
  readonly value = model('');
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Classes for the host element. */
  readonly hostClass = input('', { alias: 'class' });
  readonly touch = output<void>();

  private readonly editor = inject(CodeMirrorEditorService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    afterNextRender(() =>
      this.editor.mount({
        parent: this.host.nativeElement,
        onDocChange: (doc) => this.value.set(doc),
        onBlur: () => this.touch.emit(),
      }),
    );

    // Each effect also tracks the editor's view signal, so it reruns once mounted.
    effect(() => this.editor.setDoc(this.value()));
    effect(() => this.editor.setEditable(!this.disabled()));
    effect(() => this.editor.setReadOnly(this.readonly()));
  }
}
