import { setFollowUp } from './followUp.service.js'
import { listOverdue } from './overdue.service.js'
import { parsePage } from '../../../shared/pagination.js'

export async function updateFollowUp(req, res) {
  const agency = await setFollowUp(req.user, req.params.id, req.body.followUpAt)
  res.json({ agency })
}

export async function overdue(req, res) {
  const page = parsePage(req.query.page)
  const result = await listOverdue(req.user, page)
  res.json(result)
}
