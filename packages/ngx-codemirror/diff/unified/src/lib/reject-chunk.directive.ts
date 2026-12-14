import { Directive, inject } from '@angular/core';
import { rejectChunk } from '@codemirror/merge';
import { CODE_MIRROR_EDITOR } from '@obsidiancodes/ngx-codemirror';
import { ACTION_HOST, CHUNK_ACTIONS, runOnChunk } from './chunk-actions';

/** Rejects a change: the text goes back to the original. Which change: as `ngxCodeMirrorAcceptChunk`. */
@Directive({ selector: 'button[ngxCodeMirrorRejectChunk]', host: ACTION_HOST })
export class NgxCodeMirrorRejectChunkDirective {
  private readonly actions = inject(CHUNK_ACTIONS, { optional: true });
  private readonly editor = inject(CODE_MIRROR_EDITOR);

  protected run(event: Event): void {
    runOnChunk(event, this.actions?.reject, this.editor, (view) => rejectChunk(view));
  }
}
