import { HttpError } from './httpError.js'

// Reads ?page= from the query string. Missing means page 1.
export function parsePage(value) {
  if (value === undefined) return 1

  const page = Number(value)
  if (!Number.isInteger(page) || page < 1) {
    throw new HttpError(400, 'Invalid input', [
      { field: 'page', message: 'Page must be a whole number from 1' },
    ])
  }
  return page
}

// Returns one page of an array plus the numbers a client needs to show paging.
export function paginate(items, page, pageSize) {
  const start = (page - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    page,
    pageSize,
    total: items.length,
    totalPages: Math.max(1, Math.ceil(items.length / pageSize)),
  }
}
