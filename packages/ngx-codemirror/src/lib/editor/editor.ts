import {
  ChangeDetectionStrategy,
  Component,
  ViewEncapsulation,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import type { Text } from '@codemirror/state';
import { ɵCodeMirrorHostDirective } from './host.directive';

/**
 * A CodeMirror editor. Configured with `provideCodeMirror()`. Its content: sockets (`<ngx-code-mirror-panel>`...),
 * placed inside CodeMirror.
 *
 * It owns its text: typing writes nothing back to `[doc]`. Read it with `getText()` when you need it.
 *
 * @example
 * ```html
 * <ngx-code-mirror-editor [doc]="source()" aria-label="Source" #editor="ngxCodeMirror" />
 * <button (click)="save(editor.getText())">Save</button>
 * ```
 */
@Component({
  selector: 'ngx-code-mirror-editor',
  hostDirectives: [
    { directive: ɵCodeMirrorHostDirective, inputs: ['readonly', 'aria-label', 'aria-labelledby'] },
  ],
  template: '',
  // CodeMirror makes its DOM outside Angular: emulated styles don't reach it.
  encapsulation: ViewEncapsulation.None,
  styles: `
    ngx-code-mirror-editor {
      display: block;
    }
    ngx-code-mirror-editor > .cm-editor {
      height: 100%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxCodeMirrorEditor {
  /**
   * The document to open. When it changes, the editor opens the new one: undo history starts over.
   * Nothing happens when the editor has that text already.
   */
  readonly doc = input<string | Text>('');

  constructor() {
    const host = inject(ɵCodeMirrorHostDirective);
    effect(() => {
      const doc = this.doc();
      untracked(() => host.load(doc));
    });
  }
}
