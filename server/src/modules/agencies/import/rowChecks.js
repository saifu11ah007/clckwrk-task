import { Agency } from '../agency.model.js'
import { agencyFieldsSchema } from '../agency.validation.js'
import { toWebsiteKey } from '../websiteKey.js'
import { duplicateLabel } from '../duplicates.js'

// Each check takes rows and returns { kept, skipped }.
// A skipped row is { row, reason } so the person can find it in their file.

// Same rules as adding an agency by hand.
export function checkFields(rows) {
  const kept = []
  const skipped = []

  for (const { rowNumber, data } of rows) {
    const result = agencyFieldsSchema.safeParse(data)
    if (result.success) {
      kept.push({ rowNumber, fields: result.data, websiteKey: toWebsiteKey(result.data.website) })
    } else {
      const reason = result.error.issues.map((issue) => issue.message).join('; ')
      skipped.push({ row: rowNumber, reason })
    }
  }
  return { kept, skipped }
}

// The first row with a website wins; later rows with the same website are skipped.
export function checkRepeatsInFile(rows) {
  const firstRowByKey = new Map()
  const kept = []
  const skipped = []

  for (const row of rows) {
    const firstRow = firstRowByKey.get(row.websiteKey)
    if (firstRow) {
      skipped.push({ row: row.rowNumber, reason: `Repeated in this file (same website as row ${firstRow})` })
    } else {
      firstRowByKey.set(row.websiteKey, row.rowNumber)
      kept.push(row)
    }
  }
  return { kept, skipped }
}

// Rows whose website is already in the tracker, with the same labels as a manual add.
export async function checkExistingAgencies(user, rows) {
  const keys = rows.map((row) => row.websiteKey)
  const existing = await Agency.find({ websiteKey: { $in: keys } }).populate('owner', 'name')
  const ownerByKey = new Map(existing.map((agency) => [agency.websiteKey, agency.owner]))

  const kept = []
  const skipped = []
  for (const row of rows) {
    if (ownerByKey.has(row.websiteKey)) {
      skipped.push({ row: row.rowNumber, reason: duplicateLabel(user, ownerByKey.get(row.websiteKey)) })
    } else {
      kept.push(row)
    }
  }
  return { kept, skipped }
}
