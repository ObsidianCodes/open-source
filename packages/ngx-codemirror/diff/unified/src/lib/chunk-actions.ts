import { InjectionToken } from '@angular/core';
import type { Command } from '@codemirror/view';
import type { CodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';

/** One change's actions, as CodeMirror gives them. Provided inside `ngxCodeMirrorChunkControls`. */
export interface ChunkActions {
  accept(event: Event): void;
  reject(event: Event): void;
}
export const CHUNK_ACTIONS = new InjectionToken<ChunkActions>('CODE_MIRROR_CHUNK_ACTIONS');

/** On `mousedown`, as CodeMirror's own buttons: a click would first move the cursor. Keyboard: the click it makes. */
export const ACTION_HOST = {
  type: 'button',
  '(mousedown)': '$event.button === 0 && run($event)',
  '(click)': '$event.detail === 0 && run($event)',
};

/** The change these controls are on, or else the one at the cursor. */
export function runOnChunk(
  event: Event,
  action: ((event: Event) => void) | undefined,
  editor: CodeMirrorEditor,
  command: Command,
) {
  event.preventDefault();
  if (action) action(event);
  else editor.run(command);
}
