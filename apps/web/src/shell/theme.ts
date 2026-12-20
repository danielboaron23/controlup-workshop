// The four Pulse themes, and how a theme is applied to the page.
//
// Pulse reads its theme from two places:
//   <html data-theme="…">   which of the four themes is active
//   <body class="…">        the kit's wrapper classes, where the token variables are defined
import { uiKitWrapperClassName } from '@cu/ui-kit'
import { useLayoutEffect, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'pulse-light' | 'dark' | 'pulse-dark'
export const THEMES: Theme[] = ['light', 'pulse-light', 'dark', 'pulse-dark']

export const isDark = (theme: Theme) => theme === 'dark' || theme === 'pulse-dark'
/** The "Pulse colors" variant of a theme: the newer palette. */
export const isPulse = (theme: Theme) => theme.startsWith('pulse-')
export const makeTheme = (dark: boolean, pulse: boolean) => `${pulse ? 'pulse-' : ''}${dark ? 'dark' : 'light'}` as Theme

const BODY_CLASSES = [...uiKitWrapperClassName.split(' ').filter(Boolean), 'app-root']

/** Applies a theme to the document. Used by the app shell and by Storybook. */
export function usePulseDocument(theme: Theme) {
  useLayoutEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])
  useLayoutEffect(() => {
    document.body.classList.add(...BODY_CLASSES)
    return () => document.body.classList.remove(...BODY_CLASSES)
  }, [])
}

// --- the app's current theme, remembered between visits ---------------------------

const STORAGE_KEY = 'controlup-workshop:theme'
const listeners = new Set<() => void>()

function readStored(): Theme {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (THEMES.includes(stored as Theme)) return stored as Theme
  } catch {
    // Storage can be blocked (private mode, embedded previews). Fall back to light.
  }
  return 'light'
}

let current: Theme = readStored()

export function setTheme(theme: Theme) {
  current = theme
  try {
    window.localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Not remembered, but still applied for this visit.
  }
  listeners.forEach((notify) => notify())
}

const subscribe = (notify: () => void) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, () => current)
}
