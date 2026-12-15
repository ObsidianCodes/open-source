import { InjectionToken } from '@angular/core';

/** One folded range's actions, as CodeMirror gives them. Provided inside `ngxCodeMirrorFoldPlaceholder`. */
export interface FoldActions {
  unfold(event: Event): void;
}
export const FOLD_ACTIONS = new InjectionToken<FoldActions>('CODE_MIRROR_FOLD_ACTIONS');
