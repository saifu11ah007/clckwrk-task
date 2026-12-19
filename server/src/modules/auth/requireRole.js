import { HttpError } from '../../shared/httpError.js'

// Use after requireAuth, e.g. router.get('/users', requireAuth, requireRole(ROLES.LEAD), ...)
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user?.role)) {
      throw new HttpError(403, 'You do not have permission to do this')
    }
    next()
  }
}
