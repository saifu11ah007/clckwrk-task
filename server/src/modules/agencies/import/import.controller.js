import { importAgencies } from './import.service.js'

// Form fields: "file" (the CSV) and, for leads, an optional "owner" user id.
export async function importCsv(req, res) {
  const result = await importAgencies(req.user, req.file, req.body?.owner)
  res.json(result)
}
