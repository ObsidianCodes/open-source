import { InjectionToken } from '@angular/core';
import type { Command } from '@codemirror/view';
import type { CodeMirrorEditor } from '@obsidiancodes/ngx-codemirror';

/** One change's actions, as CodeMirror gives them. Provided inside `ngxCodeMirrorChunkControls`. */
export interface ChunkActions {
  accept(event: Event): void;
  reject(event: Event): void;
}
export const CHUNK_ACTIONS = new InjectionToken<ChunkActions>('CODE_MIRROR_CHUNK_ACTIONS');

/**
 * Both events go to `run()`, which keeps the one that acts. No condition in the binding: Angular
 * cancels an event whose handler returns `false`.
 */
export const ACTION_HOST = {
  type: 'button',
  '(mousedown)': 'run($event)',
  '(click)': 'run($event)',
};

/**
 * Mouse: the left button's `mousedown`, as CodeMirror's own buttons (a click would first move the
 * cursor). Keyboard: the click it makes, which has no `mousedown`.
 */
function acts(event: Event): boolean {
  const { button, detail } = event as MouseEvent;
  return event.type === 'mousedown' ? button === 0 : detail === 0;
}

/** The change these controls are on, or else the one at the cursor. */
export function runOnChunk(
  event: Event,
  action: ((event: Event) => void) | undefined,
  editor: CodeMirrorEditor,
  command: Command,
) {
  if (!acts(event)) return;
  event.preventDefault();
  if (action) action(event);
  else editor.run(command);
}
