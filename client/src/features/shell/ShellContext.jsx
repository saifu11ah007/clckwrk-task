import { createContext, useContext } from 'react'

// What any screen inside the app shell can ask for:
// openAgency(id) opens the details drawer, openAdd() the add dialog,
// query / setQuery is the name search in the top bar.
export const ShellContext = createContext(null)

export function useShell() {
  return useContext(ShellContext)
}
