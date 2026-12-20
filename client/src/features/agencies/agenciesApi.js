import { api, toQuery } from '../../shared/api.js'

const base = '/agencies'

export const agenciesApi = {
  list: (params) => api.get(`${base}${toQuery(params)}`),
  get: (id) => api.get(`${base}/${id}`),
  create: (fields) => api.post(base, fields),
  update: (id, fields) => api.patch(`${base}/${id}`, fields),
  remove: (id) => api.del(`${base}/${id}`),
  moveStage: (id, from, to) => api.patch(`${base}/${id}/stage`, { from, to }),
  reassign: (id, owner) => api.patch(`${base}/${id}/owner`, { owner }),
  activity: (id, page) => api.get(`${base}/${id}/activity${toQuery({ page })}`),
  addNote: (id, text) => api.post(`${base}/${id}/notes`, { text }),
  editNote: (id, noteId, text) => api.patch(`${base}/${id}/notes/${noteId}`, { text }),
  // A Date, or null to clear. JSON turns a Date into an ISO time with "Z", which the server accepts.
  setFollowUp: (id, followUpAt) => api.patch(`${base}/${id}/follow-up`, { followUpAt }),
  overdue: (page) => api.get(`${base}/overdue${toQuery({ page })}`),
  importCsv: (file, owner) => {
    const form = new FormData()
    form.append('file', file)
    if (owner) form.append('owner', owner)
    return api.upload(`${base}/import`, form)
  },
  users: () => api.get('/users'),
  countries: () => api.get('/countries'),
}

// The board shows every agency at once, but the list endpoint pages by 20,
// so this walks through all pages and joins them.
export async function listAllAgencies(params = {}) {
  const first = await agenciesApi.list({ ...params, page: 1 })
  const rest = []
  for (let page = 2; page <= first.totalPages; page += 1) {
    rest.push(agenciesApi.list({ ...params, page }))
  }
  const pages = await Promise.all(rest)
  return [first, ...pages].flatMap((result) => result.agencies)
}
