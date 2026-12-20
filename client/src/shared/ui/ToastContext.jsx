import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'

const ToastContext = createContext(null)
const TOAST_MS = 5000 // the undo window (DESIGN.md decision 1)

// One toast at a time at the bottom of the screen. showToast('Saved') or
// showToast('Moved X to Call', { undo: () => ... }).
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const timer = useRef(null)

  const hide = useCallback(() => setToast(null), [])

  const showToast = useCallback((text, options = {}) => {
    clearTimeout(timer.current)
    setToast({ id: Date.now(), text, undo: options.undo })
    timer.current = setTimeout(() => setToast(null), TOAST_MS)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  function runUndo() {
    const undo = toast.undo
    clearTimeout(timer.current)
    setToast(null)
    undo()
  }

  return (
    <ToastContext.Provider value={showToast}>
      {children}
      {toast && (
        <div key={toast.id} className="ot-pop ot-toast-dock">
          <div className="ot-toast" role="status">
            <span className="ot-toast-text">{toast.text}</span>
            {toast.undo && (
              <button type="button" className="ot-btn ot-btn--on-ink" style={{ height: 36 }} onClick={runUndo}>
                Undo
              </button>
            )}
            {!toast.undo && (
              <button type="button" className="ot-btn ot-btn--on-ink" style={{ height: 36 }} onClick={hide}>
                OK
              </button>
            )}
          </div>
          <div className="ot-toast-timer"></div>
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
