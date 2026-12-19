import { ownershipScope } from '../../auth/index.js'
import { ROLES } from '../../users/index.js'

// Makes typed text safe to use inside a search pattern, so "a.b" or "(" are
// matched literally instead of being read as pattern symbols.
export function escapeForSearch(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

// Turns the checked query into a database filter. All filters combine (AND).
export function buildFilter(user, query) {
  const filter = {}

  if (query.q) filter.name = { $regex: escapeForSearch(query.q), $options: 'i' }
  if (query.stage) filter.stage = query.stage
  if (query.country) filter.country = query.country

  // Only a lead may filter by owner; an associate's owner value is ignored.
  if (query.owner && user.role === ROLES.LEAD) filter.owner = query.owner

  // The access rule goes last, so nothing above can widen what an associate sees.
  return { ...filter, ...ownershipScope(user) }
}
