export const CSV_HEADER = 'Name,Website,Country,Contact Name,Contact Email'

// Builds CSV text from lines: csvFrom('Acme,acme.io', 'Beta,beta.io')
export function csvFrom(...lines) {
  return [CSV_HEADER, ...lines].join('\n')
}

// Uploads CSV text as a file, the way a browser form does.
export function uploadCsv(agent, content, { owner, filename = 'agencies.csv' } = {}) {
  const request = agent.post('/api/agencies/import').attach('file', Buffer.from(content), filename)
  if (owner !== undefined) request.field('owner', owner)
  return request
}
