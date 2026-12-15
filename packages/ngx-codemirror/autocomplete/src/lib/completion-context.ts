import type { Completion } from '@codemirror/autocomplete';

/** What a completion template gets: `let-completion`. */
export interface CodeMirrorCompletionContext {
  readonly $implicit: Completion;
}
