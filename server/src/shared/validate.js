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
