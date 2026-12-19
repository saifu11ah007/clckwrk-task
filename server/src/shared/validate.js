import { HttpError } from './httpError.js'

function formatIssues(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }))
}

// Checks req.body against a zod schema and replaces it with the cleaned data.
export function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {})
    if (!result.success) {
      throw new HttpError(400, 'Invalid input', formatIssues(result.error))
    }
    req.body = result.data
    next()
  }
}

// Checks the query string (?a=1&b=2) against a zod schema. Express does not allow
// replacing req.query, so the cleaned values are put on req.validatedQuery.
export function validateQuery(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.query ?? {})
    if (!result.success) {
      throw new HttpError(400, 'Invalid input', formatIssues(result.error))
    }
    req.validatedQuery = result.data
    next()
  }
}
