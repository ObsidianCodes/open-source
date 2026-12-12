/**
 * Internal: same options. Keys `Object.is`, one level deeper for nested objects (`diffConfig`,
 * `collapseUnchanged`). Exported (`ɵ`) for this package's entry points (`/unified`, `/split`). Not public API.
 */
export function ɵsameOptions(a: object, b: object): boolean {
  return shallowEqual(a, b, sameValue);
}

/**
 * Internal: the options of `next` that differ from `previous`, compared as {@link ɵsameOptions} does.
 * One that is gone is there as `undefined`. Exported (`ɵ`) for `/split`. Not public API.
 */
export function ɵchangedOptions<T extends object>(previous: T, next: T): Partial<T> {
  const changed: Partial<T> = {};
  for (const key of Object.keys({ ...previous, ...next }) as (keyof T)[]) {
    if (!sameValue(previous[key], next[key])) changed[key] = next[key];
  }
  return changed;
}

/** `Object.is`, or plain objects with the same entries. */
function sameValue(x: unknown, y: unknown): boolean {
  return Object.is(x, y) || (isPlainObject(x) && isPlainObject(y) && shallowEqual(x, y));
}

/** Same own keys, values equal by `eq`. */
export function shallowEqual(a: object, b: object, eq: (x: unknown, y: unknown) => boolean = Object.is): boolean {
  const keysA = Object.keys(a);
  if (keysA.length !== Object.keys(b).length) return false;
  return keysA.every(
    (key) => Object.hasOwn(b, key) && eq((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key]),
  );
}

/** An object literal or `Object.create(null)` (not an array, class instance or null). */
export function isPlainObject(value: unknown): value is object {
  if (typeof value !== 'object' || value === null) return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}
