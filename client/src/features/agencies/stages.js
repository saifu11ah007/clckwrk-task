// Mirrors server/src/modules/agencies/stages.js.
export const STAGES = ['found', 'contacted', 'replied', 'call', 'client', 'lost']
export const ACTIVE_STAGES = ['found', 'contacted', 'replied', 'call'] // only these can be overdue

export const STAGE_LABEL = {
  found: 'Found',
  contacted: 'Contacted',
  replied: 'Replied',
  call: 'Call',
  client: 'Client',
  lost: 'Lost',
}

// The happy path used by Back / Next and swipes on the phone board. Lost steps back to Call.
const FLOW = ['found', 'contacted', 'replied', 'call', 'client']

export function nextStage(stage) {
  const i = FLOW.indexOf(stage)
  return i >= 0 && i < FLOW.length - 1 ? FLOW[i + 1] : null
}

export function previousStage(stage) {
  if (stage === 'lost') return 'call'
  const i = FLOW.indexOf(stage)
  return i > 0 ? FLOW[i - 1] : null
}
