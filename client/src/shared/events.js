// A tiny message bus between screens, so the board, lists and sidebar stay in step
// without a global store. Example: emit('agency-updated', { agency }).

export function emit(name, detail) {
  window.dispatchEvent(new CustomEvent(`ot:${name}`, { detail }))
}

// Returns an unsubscribe function, handy as a useEffect cleanup.
export function on(name, handler) {
  const listener = (event) => handler(event.detail)
  window.addEventListener(`ot:${name}`, listener)
  return () => window.removeEventListener(`ot:${name}`, listener)
}
