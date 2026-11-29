export type Theme = 'dark' | 'light'

const listeners = new Set<() => void>()

// index.html sets data-theme before first paint; the DOM attribute is the source of truth.
export const getTheme = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark')

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // storage blocked: theme still applies for this session
  }
  listeners.forEach((l) => l())
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
