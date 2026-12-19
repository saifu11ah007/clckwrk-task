import { HttpError } from './httpError.js'

export function notFound(req, res) {
  res.status(404).json({ error: 'Not found' })
}

// Express recognises an error handler by its four arguments, so `next` must stay.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    const body = { error: err.message }
    if (err.details) body.details = err.details
    return res.status(err.status).json(body)
  }

  // Thrown by express.json() when the request body is not valid JSON.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON' })
  }

  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
}
