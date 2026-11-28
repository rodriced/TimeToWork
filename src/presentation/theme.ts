import { useSyncExternalStore } from 'react'

// UI preference only (not business data): stored by the presentation layer.
// Keep the key and logic in sync with the inline script in index.html.
export const THEME_STORAGE_KEY = 'ttw-theme'

export type ThemePreference = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#ffffff',
  dark: '#0f172a',
}

const listeners = new Set<() => void>()

function darkQuery() {
  return window.matchMedia('(prefers-color-scheme: dark)')
}

export function getThemePreference(): ThemePreference {
  const stored = localStorage.getItem(THEME_STORAGE_KEY)
  return stored === 'light' || stored === 'dark' ? stored : 'system'
}

export function getResolvedTheme(): ResolvedTheme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function applyTheme() {
  const preference = getThemePreference()
  const isDark = preference === 'dark' || (preference === 'system' && darkQuery().matches)
  document.documentElement.classList.toggle('dark', isDark)
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', THEME_COLORS[isDark ? 'dark' : 'light'])
  listeners.forEach((listener) => listener())
}

export function setThemePreference(preference: ThemePreference) {
  if (preference === 'system') {
    localStorage.removeItem(THEME_STORAGE_KEY)
  } else {
    localStorage.setItem(THEME_STORAGE_KEY, preference)
  }
  applyTheme()
}

export function toggleTheme() {
  setThemePreference(getResolvedTheme() === 'dark' ? 'light' : 'dark')
}

/** Call once at startup: applies the theme and follows OS changes in "system" mode. */
export function initTheme() {
  applyTheme()
  darkQuery().addEventListener('change', applyTheme)
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useResolvedTheme(): ResolvedTheme {
  return useSyncExternalStore(subscribe, getResolvedTheme)
}
