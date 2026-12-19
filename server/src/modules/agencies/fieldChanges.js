// Compares the requested edits with the stored agency and keeps only real changes,
// e.g. [{ field: 'contactName', from: 'Zara', to: 'Omar' }].
// Sending a value that is already stored is not a change.
export function findFieldChanges(agency, edits) {
  const changes = []

  for (const [field, newValue] of Object.entries(edits)) {
    const oldValue = agency[field] ?? null
    const value = newValue ?? null

    if (oldValue !== value) {
      changes.push({ field, from: oldValue, to: value })
    }
  }
  return changes
}

// Turns the change list back into the fields to save: { contactName: 'Omar' }.
export function toUpdateFields(changes) {
  return Object.fromEntries(changes.map(({ field, to }) => [field, to]))
}
