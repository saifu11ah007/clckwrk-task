// A MongoDB id is exactly 24 hex characters. Checking this first lets a malformed
// id get the same 404 as a missing record, instead of a database error.
const OBJECT_ID_PATTERN = /^[a-f0-9]{24}$/i

export function isValidObjectId(value) {
  return typeof value === 'string' && OBJECT_ID_PATTERN.test(value)
}
