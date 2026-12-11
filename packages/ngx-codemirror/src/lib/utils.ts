/**
 * The smallest single change turning `current` into `next`: common start and end kept.
 * A whole-document replace would move every position into the replaced range, so cursor,
 * decorations (diff collapses, lint marks) and incremental state (diff chunks) would be lost.
 * `null` when equal.
 */
export function minimalChange(current: string, next: string): { from: number; to: number; insert: string } | null {
  if (current === next) return null;
  let from = 0;
  const max = Math.min(current.length, next.length);
  while (from < max && current.charCodeAt(from) === next.charCodeAt(from)) from++;
  let to = current.length;
  let toNext = next.length;
  while (to > from && toNext > from && current.charCodeAt(to - 1) === next.charCodeAt(toNext - 1)) {
    to--;
    toNext--;
  }
  // Don't split a surrogate pair (emoji etc.).
  if (from > 0 && isLowSurrogate(current.charCodeAt(from))) from--;
  if (to < current.length && isLowSurrogate(current.charCodeAt(to))) {
    to++;
    toNext++;
  }
  return { from, to, insert: next.slice(from, toNext) };
}

/** UTF-16 low (trailing) surrogate: the second half of a pair. */
export function isLowSurrogate(code: number): boolean {
  return code >= 0xdc00 && code <= 0xdfff;
}
