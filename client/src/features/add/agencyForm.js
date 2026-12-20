const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The form's starting values, from an agency (edit) or empty (add).
export function formValues(agency) {
  return {
    name: agency?.name ?? '',
    website: agency?.website ?? '',
    contactName: agency?.contactName ?? '',
    contactEmail: agency?.contactEmail ?? '',
    country: agency?.country ?? '',
    owner: '',
  }
}

// Quick checks before sending, with the same words the server uses.
// The server checks everything again (website format, country, duplicates).
export function checkForm(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Name is required'
  if (!values.website.trim()) errors.website = 'Website is required'
  if (values.contactEmail.trim() && !EMAIL.test(values.contactEmail.trim())) {
    errors.contactEmail = 'Enter a valid email'
  }
  return errors
}

// The body for POST / PATCH. Empty optional fields are sent as "" and saved as null.
export function toBody(values, withOwner) {
  const body = {
    name: values.name,
    website: values.website,
    contactName: values.contactName,
    contactEmail: values.contactEmail,
    country: values.country,
  }
  if (withOwner && values.owner) body.owner = values.owner
  return body
}
