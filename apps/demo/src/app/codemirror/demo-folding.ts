import { foldService } from '@codemirror/language';

/**
 * Demo fold source: a line ending in "{" folds up to its matching "}". A real app gets this from a
 * language package (`javascript()`...).
 */
export const demoBraceFolding = foldService.of((state, lineStart, lineEnd) => {
  const line = state.doc.lineAt(lineStart);
  if (!line.text.trimEnd().endsWith('{')) return null;
  let depth = 0;
  for (let number = line.number; number <= state.doc.lines; number++) {
    const text = state.doc.line(number).text;
    for (const char of text) {
      if (char === '{') depth++;
      else if (char === '}' && --depth === 0) {
        if (number === line.number) return null;
        const closing = state.doc.line(number);
        return { from: lineEnd, to: closing.from + closing.text.indexOf('}') };
      }
    }
  }
  return null;
});

export const FOLDING_SAMPLE = `// Click a fold marker, or Ctrl-Shift-[ on a "{" line.
function outer() {
  const a = 1;
  function inner() {
    return a + 1;
  }
  return inner();
}

const config = {
  name: 'demo',
  tabs: 2,
};
`;
