import { autocompletion, completeFromList, type Completion } from '@codemirror/autocomplete';

/** Demo words. Some have CodeMirror's `info`: its own box shows only those. */
const WORDS: Completion[] = [
  {
    label: 'console',
    type: 'variable',
    detail: 'Console',
    info: 'Native info: the browser console.',
  },
  { label: 'const', type: 'keyword', detail: 'declaration' },
  { label: 'constructor', type: 'method', detail: '()' },
  { label: 'function', type: 'keyword', detail: 'declaration', boost: 1 },
  {
    label: 'fetch',
    type: 'function',
    detail: '(input, init?)',
    info: 'Native info: makes a request.',
  },
  { label: 'filter', type: 'method', detail: '(predicate)' },
  { label: 'return', type: 'keyword' },
  { label: 'readonly', type: 'keyword', boost: 1 },
];

/** The demo's completion: a word list, on top of CodeMirror's default options. */
export const demoCompletion = autocompletion({ override: [completeFromList(WORDS)] });

export const COMPLETION_SAMPLE = `// Type "co", "f" or "re", or press Ctrl-Space.
function greet(name) {
  
}
`;
