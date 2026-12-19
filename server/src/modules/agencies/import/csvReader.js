import { parse } from 'csv-parse/sync'
import { HttpError } from '../../../shared/httpError.js'
import { mapHeaders, findMissingFields } from './headers.js'

export const MAX_ROWS = 1000

// Reads the CSV into [{ rowNumber, data }]. rowNumber is the line people see in a
// spreadsheet: the header is row 1, so the first data row is row 2.
export function readCsv(buffer) {
  let missingFields = []

  let records
  try {
    records = parse(buffer, {
      bom: true, // Excel adds an invisible marker at the start of the file
      columns: (headers) => {
        const mapped = mapHeaders(headers)
        missingFields = findMissingFields(mapped)
        return mapped
      },
      skip_empty_lines: true,
      trim: true,
      relax_column_count: true, // a short row is checked like any other, not fatal
      info: true,
    })
  } catch (err) {
    throw new HttpError(400, `Could not read the CSV: ${err.message}`)
  }

  if (missingFields.length > 0) {
    throw new HttpError(400, `Missing column: ${missingFields.join(', ')}`)
  }
  if (records.length === 0) {
    throw new HttpError(400, 'The file has no rows to import')
  }
  if (records.length > MAX_ROWS) {
    throw new HttpError(400, `The file has more than ${MAX_ROWS} rows`)
  }

  return records.map(({ record, info }) => ({ rowNumber: info.lines, data: record }))
}
