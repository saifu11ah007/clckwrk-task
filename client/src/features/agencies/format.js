import { ACTIVE_STAGES } from './stages.js'

const HOUR = 3600000
const DAY = 86400000
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pad = (n) => String(n).padStart(2, '0')

// "Today 15:30", "Tomorrow 10:00", "Fri 11:00", "22 Dec 10:00" in the user's local time.
export function whenLabel(value, now = Date.now()) {
  const date = new Date(value)
  const time = `${pad(date.getHours())}:${pad(date.getMinutes())}`
  const today = new Date(now)
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()
  const days = Math.floor((date.getTime() - startOfToday) / DAY)

  if (days === 0) return `Today ${time}`
  if (days === 1) return `Tomorrow ${time}`
  if (days === -1) return `Yesterday ${time}`
  if (days > 1 && days < 7) return `${WEEKDAYS[date.getDay()]} ${time}`
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${time}`
}

// "just now", "12 min ago", "5h ago", "3d ago".
export function ago(value, now = Date.now()) {
  const minutes = Math.round((now - new Date(value).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.round(hours / 24)}d ago`
}

export function isOverdue(agency, now = Date.now()) {
  return Boolean(agency.followUpAt) && ACTIVE_STAGES.includes(agency.stage) && new Date(agency.followUpAt).getTime() < now
}

// The follow-up tag: overdue = ink with lime, today = lime, later = outline, none = dashed.
export function dueInfo(agency, now = Date.now()) {
  if (!agency.followUpAt) return { has: false, label: 'No follow-up', cls: 'ot-due ot-due--none' }
  const at = new Date(agency.followUpAt).getTime()

  if (isOverdue(agency, now)) {
    const hours = Math.max(1, Math.round((now - at) / HOUR))
    const label = hours < 24 ? `Overdue ${hours}h` : `Overdue ${Math.round(hours / 24)}d`
    return { has: true, overdue: true, label, cls: 'ot-due ot-due--overdue' }
  }
  const label = whenLabel(at, now)
  if (!ACTIVE_STAGES.includes(agency.stage)) return { has: true, label, cls: 'ot-due ot-due--none' }
  return { has: true, label, cls: label.startsWith('Today') ? 'ot-due ot-due--today' : 'ot-due' }
}

export function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return parts.slice(0, 2).map((part) => part[0].toUpperCase()).join('') || '?'
}

export function firstName(name = '') {
  return name.trim().split(/\s+/)[0] || name
}

// The value an <input type="datetime-local"> expects: "2026-12-24T10:00" in local time.
export function toLocalInput(value) {
  if (!value) return ''
  const d = new Date(value)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// A local day + time as a full moment, e.g. daysFromToday(1, 10) = tomorrow 10:00.
export function daysFromToday(days, hour) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hour, 0, 0, 0)
  return d
}

// Agencies, users and notes may come back with `id` (toJSON) or `_id`; this reads either.
export function idOf(value) {
  if (!value) return null
  if (typeof value === 'string') return value
  return value.id ?? value._id ?? null
}
