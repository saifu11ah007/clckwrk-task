import { Agency } from '../agency.model.js'
import { ACTIVE_STAGES } from '../stages.js'
import { ownershipScope } from '../../auth/index.js'

export const OVERDUE_PAGE_SIZE = 20

// Agencies still being worked on whose follow-up time has passed, oldest first.
// Associates see their own, a lead sees everyone's (FR-5.4, FR-5.5).
export async function listOverdue(user, page) {
  const filter = {
    stage: { $in: ACTIVE_STAGES },
    followUpAt: { $ne: null, $lt: new Date() },
    ...ownershipScope(user),
  }

  const [agencies, total] = await Promise.all([
    Agency.find(filter)
      .sort({ followUpAt: 1, _id: 1 })
      .skip((page - 1) * OVERDUE_PAGE_SIZE)
      .limit(OVERDUE_PAGE_SIZE)
      .populate('owner', 'name'),
    Agency.countDocuments(filter),
  ])

  return {
    agencies,
    page,
    pageSize: OVERDUE_PAGE_SIZE,
    total,
    totalPages: Math.max(1, Math.ceil(total / OVERDUE_PAGE_SIZE)),
  }
}
