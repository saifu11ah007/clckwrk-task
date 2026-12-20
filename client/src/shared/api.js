// One place that talks to the Express API. The session lives in an httpOnly cookie,
// so every call just sends cookies along (same origin through the Vite proxy).

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message)
    this.status = status
    this.details = details // [{ field, message }] for 400 "Invalid input"
  }
}

// Any 401 tells the app the session is gone; AuthContext decides what to show.
export const SESSION_ENDED_EVENT = 'ot:session-ended'

async function request(method, path, { body, form } = {}) {
  const options = { method, credentials: 'same-origin', headers: {} }
  if (form) {
    options.body = form // the browser sets the multipart header itself
  } else if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`/api${path}`, options)
  } catch {
    throw new ApiError(0, 'Can not reach the server. Is it running?')
  }

  if (res.status === 204) return null
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event(SESSION_ENDED_EVENT))
    throw new ApiError(res.status, data.error || 'Something went wrong', data.details)
  }
  return data
}

// Turns { q: 'pix', stage: '' } into "?q=pix", skipping empty values.
export function toQuery(params = {}) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, value)
  }
  const text = query.toString()
  return text ? `?${text}` : ''
}

// Turns 400 details into { website: 'Enter a valid website...' } for the form fields.
export function fieldErrors(error) {
  const errors = {}
  for (const item of error?.details ?? []) {
    if (item.field && !errors[item.field]) errors[item.field] = item.message
  }
  return errors
}

export const api = {
  get: (path) => request('GET', path),
  post: (path, body) => request('POST', path, { body }),
  patch: (path, body) => request('PATCH', path, { body }),
  del: (path) => request('DELETE', path),
  upload: (path, form) => request('POST', path, { form }),
}
