import { Directive, inject } from '@angular/core';
import { acceptChunk } from '@codemirror/merge';
import { CODE_MIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';
import { ACTION_HOST, CHUNK_ACTIONS, runOnChunk } from './chunk-actions';

/**
 * Accepts a change: it becomes part of the original. Inside `ngxCodeMirrorChunkControls`: that change.
 * Elsewhere in the editor (a panel): the change at the cursor.
 */
@Directive({ selector: 'button[ngxCodeMirrorAcceptChunk]', host: ACTION_HOST })
export class NgxCodeMirrorAcceptChunkDirective {
  private readonly actions = inject(CHUNK_ACTIONS, { optional: true });
  private readonly editor = inject(CODE_MIRROR_EDITOR);

  protected run(event: Event): void {
    runOnChunk(event, this.actions?.accept, this.editor, (view) => acceptChunk(view));
  }
}
