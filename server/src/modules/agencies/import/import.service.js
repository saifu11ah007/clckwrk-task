import { readCsv } from './csvReader.js'
import { checkFields, checkRepeatsInFile, checkExistingAgencies } from './rowChecks.js'
import { insertRows } from './insertRows.js'
import { chooseOwnerForNewAgency } from '../owner.service.js'
import { ROLES } from '../../users/index.js'
import { HttpError } from '../../../shared/httpError.js'
import { isValidObjectId } from '../../../shared/objectId.js'

// One owner for the whole file. An associate always owns their imports;
// a lead may pick an associate (or leave it empty to own them).
async function chooseImportOwner(user, requestedOwner) {
  const ownerId = user.role === ROLES.LEAD ? requestedOwner?.trim() || undefined : undefined

  if (ownerId && !isValidObjectId(ownerId)) {
    throw new HttpError(400, 'Invalid input', [{ field: 'owner', message: 'Owner must be a user id' }])
  }
  return chooseOwnerForNewAgency(user, ownerId)
}

// The whole import: read -> check fields -> repeats in file -> already in tracker -> save.
export async function importAgencies(user, file, requestedOwner) {
  const owner = await chooseImportOwner(user, requestedOwner)
  const rows = readCsv(file.buffer)

  const fieldCheck = checkFields(rows)
  const repeatCheck = checkRepeatsInFile(fieldCheck.kept)
  const existingCheck = await checkExistingAgencies(user, repeatCheck.kept)
  const saved = await insertRows(existingCheck.kept, owner, user)

  const skippedRows = [
    ...fieldCheck.skipped,
    ...repeatCheck.skipped,
    ...existingCheck.skipped,
    ...saved.skipped,
  ].sort((a, b) => a.row - b.row)

  return {
    total: rows.length,
    added: saved.added,
    skipped: skippedRows.length,
    skippedRows,
  }
}
