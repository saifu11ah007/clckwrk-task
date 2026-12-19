import { Agency } from './agency.model.js'
import { ownershipScope } from '../auth/index.js'
import { HttpError } from '../../shared/httpError.js'
import { isValidObjectId } from '../../shared/objectId.js'

// Every route that works on one agency loads it through here.
// Another associate's agency, a missing one and a malformed id all give the same 404,
// so nothing reveals that the agency exists.
export async function findAgencyInScope(user, agencyId, extraFields) {
  if (!isValidObjectId(agencyId)) {
    throw new HttpError(404, 'Not found')
  }

  const query = Agency.findOne({ _id: agencyId, ...ownershipScope(user) })
  if (extraFields) query.select(extraFields)

  const agency = await query
  if (!agency) {
    throw new HttpError(404, 'Not found')
  }
  return agency
}
