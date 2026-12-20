import { type ReactNode, useEffect } from 'react'
import { AiGradient } from '../shell/AssistantPanel'
import { setTheme, type Theme, usePulseDocument, useTheme } from '../shell/theme'

/** Applies the theme picked in the Storybook toolbar, the same way the app shell does. */
export function ThemeFrame({ theme, children }: { theme: Theme; children: ReactNode }) {
  useEffect(() => setTheme(theme), [theme])
  usePulseDocument(useTheme())
  return (
    <>
      <AiGradient />
      {children}
    </>
  )
}
