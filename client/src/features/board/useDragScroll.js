import { useRef } from 'react'

// Lets a mouse drag a sideways-scrolling row (touch already scrolls on its own).
// A drag longer than 5 px swallows the click, so letting go does not also pick a tab.
export function useDragScroll() {
  const drag = useRef(null)
  const moved = useRef(false)

  return {
    onPointerDown(event) {
      if (event.pointerType !== 'mouse') return
      drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft }
      moved.current = false
    },
    onPointerMove(event) {
      if (!drag.current) return
      const dx = event.clientX - drag.current.x
      if (Math.abs(dx) > 5) {
        moved.current = true
        event.currentTarget.classList.add('ot-stagetabs--dragging')
      }
      event.currentTarget.scrollLeft = drag.current.left - dx
    },
    onPointerUp(event) {
      drag.current = null
      event.currentTarget.classList.remove('ot-stagetabs--dragging')
    },
    onPointerLeave(event) {
      drag.current = null
      event.currentTarget.classList.remove('ot-stagetabs--dragging')
    },
    onClickCapture(event) {
      if (moved.current) {
        event.stopPropagation()
        event.preventDefault()
        moved.current = false
      }
    },
  }
}
