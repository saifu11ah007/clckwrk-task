import { STAGE_LABEL } from '../agencies/stages.js'

const FIELD_LABEL = {
  name: 'name',
  website: 'website',
  country: 'country',
  contactName: 'contact name',
  contactEmail: 'contact email',
}

// One timeline entry in plain words.
export function activityText(entry) {
  if (entry.type === 'created') return `Created in ${STAGE_LABEL[entry.toStage] ?? 'Found'}`
  if (entry.type === 'owner') {
    return `Owner changed from ${entry.fromOwner?.name ?? 'someone'} to ${entry.toOwner?.name ?? 'someone'}`
  }
  if (entry.type === 'updated') {
    const fields = (entry.changes ?? []).map((change) => FIELD_LABEL[change.field] ?? change.field)
    return `Edited ${fields.join(', ')}`
  }
  return `Moved from ${STAGE_LABEL[entry.fromStage]} to ${STAGE_LABEL[entry.toStage]}`
}

// "website: old.example to new.example" lines for an edit entry.
export function changeLines(entry) {
  return (entry.changes ?? []).map(
    (change) => `${FIELD_LABEL[change.field] ?? change.field}: ${change.from ?? 'empty'} to ${change.to ?? 'empty'}`,
  )
}
