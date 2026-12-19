// Column names people actually use, matched without case, spaces or punctuation:
// "Contact Name", "contact_name" and "CONTACTNAME" all mean contactName.
const HEADER_ALIASES = {
  name: 'name',
  agency: 'name',
  agencyname: 'name',
  website: 'website',
  url: 'website',
  site: 'website',
  country: 'country',
  contactname: 'contactName',
  contact: 'contactName',
  contactperson: 'contactName',
  contactemail: 'contactEmail',
  email: 'contactEmail',
}

export const REQUIRED_FIELDS = ['name', 'website']

function toFieldName(header) {
  const simplified = header.toLowerCase().replace(/[^a-z]/g, '')
  return HEADER_ALIASES[simplified]
}

// Maps the header row to field names. Unknown columns, and a second column for a
// field already taken, become false, which tells the CSV reader to skip them.
export function mapHeaders(headers) {
  const used = new Set()

  return headers.map((header) => {
    const field = toFieldName(header)
    if (!field || used.has(field)) return false
    used.add(field)
    return field
  })
}

export function findMissingFields(mappedHeaders) {
  return REQUIRED_FIELDS.filter((field) => !mappedHeaders.includes(field))
}
