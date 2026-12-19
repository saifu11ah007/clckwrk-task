// Pipeline stages in order. New agencies start in the first one.
export const STAGES = Object.freeze(['found', 'contacted', 'replied', 'call', 'client', 'lost'])

export const FIRST_STAGE = STAGES[0]

// Stages still being worked on. Only these can be overdue (D-10).
export const ACTIVE_STAGES = Object.freeze(['found', 'contacted', 'replied', 'call'])
