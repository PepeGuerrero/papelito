/**
 * Narrows `value` to non-nullable, throwing with `message` otherwise.
 * For invariants that the type system can't express (e.g. array lookups).
 */
export function assertDefined<T>(
  value: T,
  message = "Expected value to be defined",
): asserts value is NonNullable<T> {
  if (value === null || value === undefined) {
    throw new Error(message);
  }
}
