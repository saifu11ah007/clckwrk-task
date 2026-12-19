import { createAgency, getAgency, updateAgency, deleteAgency } from './agency.service.js'
import { listAgencies } from './search/listAgencies.js'
import { reassignAgency } from './owner.service.js'
import { listActivity } from './activity.service.js'
import { parsePage } from '../../shared/pagination.js'

export async function create(req, res) {
  const agency = await createAgency(req.user, req.body)
  res.status(201).json({ agency })
}

export async function list(req, res) {
  const result = await listAgencies(req.user, req.validatedQuery)
  res.json(result)
}

export async function getOne(req, res) {
  const agency = await getAgency(req.user, req.params.id)
  res.json({ agency })
}

export async function update(req, res) {
  const agency = await updateAgency(req.user, req.params.id, req.body)
  res.json({ agency })
}

export async function remove(req, res) {
  await deleteAgency(req.user, req.params.id)
  res.status(204).end()
}

export async function reassign(req, res) {
  const agency = await reassignAgency(req.user, req.params.id, req.body.owner)
  res.json({ agency })
}

export async function activity(req, res) {
  const page = parsePage(req.query.page)
  const result = await listActivity(req.user, req.params.id, page)
  res.json(result)
}
