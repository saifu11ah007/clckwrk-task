import { ROLES } from '../users/roles.js'

// The access rule in one place. Every agency query adds this filter:
// a lead reaches every agency, an associate only the ones they own.
// A record outside the filter is simply not found, so the API answers 404.
export function ownershipScope(user) {
  if (user.role === ROLES.LEAD) {
    return {}
  }
  return { owner: user.id }
}
