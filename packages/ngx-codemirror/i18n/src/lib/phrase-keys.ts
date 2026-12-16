/**
 * Texts CodeMirror's own packages look up with `state.phrase()`, by package. Read from their sources:
 * check again when a `@codemirror/*` version moves. `$` is filled in by CodeMirror.
 */
export const CODE_MIRROR_PHRASE_KEYS = {
  view: ['close', 'Control character'],
  commands: ['Selection deleted'],
  search: [
    'Find',
    'next',
    'previous',
    'all',
    'match case',
    'regexp',
    'by word',
    'replace',
    'Replace',
    'replace all',
    'close',
    'current match',
    'on line',
    'replaced $ matches',
    'replaced match on line $',
    'Go to line',
    'go',
  ],
  lint: ['Diagnostics', 'No diagnostics', 'close'],
  autocomplete: ['Completions'],
  language: ['Fold line', 'Unfold line', 'Folded lines', 'Unfolded lines', 'to', 'folded code', 'unfold'],
  merge: ['Accept', 'Reject', 'Revert this chunk', '$ unchanged lines', '$ more lines'],
} as const;

type PhraseKeys = typeof CODE_MIRROR_PHRASE_KEYS;

/** A text of CodeMirror's own packages. */
export type CodeMirrorPhraseKey = PhraseKeys[keyof PhraseKeys][number];

/**
 * Translations, keyed by CodeMirror's English text. Missing: the English text. Other keys
 * (third-party extensions) are accepted too.
 */
export type CodeMirrorPhrases = Readonly<Partial<Record<CodeMirrorPhraseKey, string>>> &
  Readonly<Record<string, string>>;
