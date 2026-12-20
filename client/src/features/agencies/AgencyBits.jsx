import { useAuth } from '../auth/AuthContext.jsx'
import { STAGE_LABEL } from './stages.js'
import { dueInfo, idOf, initials } from './format.js'

export function StageBadge({ stage, style }) {
  return <span className={`ot-stage ot-stage--${stage}`} style={style}>{STAGE_LABEL[stage]}</span>
}

export function DueTag({ agency, showNone = true, style }) {
  const due = dueInfo(agency)
  if (!due.has && !showNone) return null
  return <span className={due.cls} style={style}>{due.label}</span>
}

// Owner initials; lime when it is the signed-in user.
export function OwnerAvatar({ owner, size }) {
  const { user } = useAuth()
  const mine = idOf(owner) === user?.id
  const style = size ? { width: size, height: size } : undefined
  return (
    <span className={mine ? 'ot-avatar ot-avatar--you' : 'ot-avatar'} title={owner?.name} style={style}>
      {initials(owner?.name)}
    </span>
  )
}
