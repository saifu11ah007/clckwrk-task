import { Agency } from '../agency.model.js'
import { ACTIVITY_TYPES } from '../activity.schema.js'
import { FIRST_STAGE } from '../stages.js'
import { isDuplicateKeyError } from '../duplicates.js'

function toAgencyDocument(row, owner, user) {
  return {
    ...row.fields,
    websiteKey: row.websiteKey,
    owner,
    createdBy: user.id,
    activity: [{ type: ACTIVITY_TYPES.CREATED, by: user.id, toStage: FIRST_STAGE }],
  }
}

// Saves all rows in one go. "ordered: false" lets the good rows through if a few
// collide with an agency someone else added a moment ago; those come back as skipped.
export async function insertRows(rows, owner, user) {
  if (rows.length === 0) return { added: 0, skipped: [] }

  const documents = rows.map((row) => toAgencyDocument(row, owner, user))

  try {
    await Agency.insertMany(documents, { ordered: false })
    return { added: rows.length, skipped: [] }
  } catch (err) {
    const writeErrors = err.writeErrors ?? []
    const allDuplicates = writeErrors.length > 0 && writeErrors.every(isDuplicateKeyError)
    if (!allDuplicates) throw err

    const skipped = writeErrors.map((writeError) => ({
      row: rows[writeError.index].rowNumber,
      reason: 'Already in the tracker',
    }))
    return { added: rows.length - skipped.length, skipped }
  }
}
