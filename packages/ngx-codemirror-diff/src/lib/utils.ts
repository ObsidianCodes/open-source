/**
 * Internal: same options. Keys `Object.is`, one level deeper for nested objects (`diffConfig`,
 * `collapseUnchanged`). Exported (`ɵ`) for this package's entry points (`/unified`, `/split`). Not public API.
 */
export function ɵsameOptions(a: object, b: object): boolean {
  return shallowEqual(a, b, (x, y) => Object.is(x, y) || (isPlainObject(x) && isPlainObject(y) && shallowEqual(x, y)));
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
