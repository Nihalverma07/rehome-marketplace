import { createContext, useContext, useEffect, useState } from 'react'

const STORAGE_KEY = 'rehome:saved'
const SavedContext = createContext(null)

export function SavedProvider({ children }) {
  const [savedIds, setSavedIds] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
      return Array.isArray(parsed) ? parsed.filter(Number.isFinite) : []
    } catch {
      return []
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedIds))
    } catch {
      // The saved list still works for this visit if storage is blocked.
    }
  }, [savedIds])

  const toggleSaved = (id) => {
    setSavedIds((ids) => (ids.includes(id) ? ids.filter((savedId) => savedId !== id) : [...ids, id]))
  }

  const isSaved = (id) => savedIds.includes(id)

  return (
    <SavedContext.Provider value={{ savedIds, toggleSaved, isSaved }}>
      {children}
    </SavedContext.Provider>
  )
}

export function useSaved() {
  const context = useContext(SavedContext)
  if (!context) throw new Error('useSaved must be used inside SavedProvider')
  return context
}
