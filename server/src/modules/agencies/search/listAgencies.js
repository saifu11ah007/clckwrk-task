import { Agency } from '../agency.model.js'
import { buildFilter } from './buildFilter.js'

export const LIST_PAGE_SIZE = 20

// One page of the agencies the user may see, matching the search and filters,
// newest first. The database does the paging, so only 20 are ever loaded.
export async function listAgencies(user, query) {
  const filter = buildFilter(user, query)
  const page = query.page ?? 1

  const [agencies, total] = await Promise.all([
    Agency.find(filter)
      .sort({ createdAt: -1, _id: -1 }) // _id breaks ties so pages never overlap
      .skip((page - 1) * LIST_PAGE_SIZE)
      .limit(LIST_PAGE_SIZE)
      .populate('owner', 'name'),
    Agency.countDocuments(filter),
  ])

  return {
    agencies,
    page,
    pageSize: LIST_PAGE_SIZE,
    total,
    totalPages: Math.max(1, Math.ceil(total / LIST_PAGE_SIZE)),
  }
}
