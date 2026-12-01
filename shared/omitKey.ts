/** Shallow copy of `obj` without `key` (typed alternative to destructuring an unused binding). */
export function omitKey<T extends object, K extends keyof T>(
  obj: T,
  key: K
): Omit<T, K> {
  const copy = { ...obj };
  delete copy[key];
  return copy;
}
