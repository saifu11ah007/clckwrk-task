import { useEffect } from 'react'

// A centred dialog over a dark scrim (bottom sheet on phones, via CSS).
// Escape closes it unless `onClose` is left out (for dialogs that must be answered).
export default function Dialog({ label, onClose, children, as: Tag = 'div', role = 'dialog', ...rest }) {
  useEffect(() => {
    if (!onClose) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="ot-scrim ot-fade" style={{ position: 'fixed', inset: 0, zIndex: 50 }}>
      <Tag className="ot-dialog" role={role} aria-modal="true" aria-label={label} {...rest}>
        {children}
      </Tag>
    </div>
  )
}
