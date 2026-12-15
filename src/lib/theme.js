import { themeSchema } from '../schemas/theme.js'

// Light / dark mode. The tokens in index.css switch when <html> has the `dark` class.
// The user's choice is kept in localStorage; without one, the OS setting is used.
const THEME_KEY = 'nexa.theme'

export function getTheme() {
  const saved = themeSchema.safeParse(localStorage.getItem(THEME_KEY))
  if (saved.success) return saved.data
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark')
}

export function saveTheme(theme) {
  localStorage.setItem(THEME_KEY, theme)
  applyTheme(theme)
}
