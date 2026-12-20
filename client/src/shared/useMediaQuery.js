import { useEffect, useState } from 'react'

// True while the CSS media query matches, e.g. useMediaQuery('(max-width: 719px)').
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const list = window.matchMedia(query)
    const update = () => setMatches(list.matches)
    update()
    list.addEventListener('change', update)
    return () => list.removeEventListener('change', update)
  }, [query])

  return matches
}

// The phone layout (bottom tabs, one stage at a time) starts under 720 px.
export function usePhone() {
  return useMediaQuery('(max-width: 719px)')
}
