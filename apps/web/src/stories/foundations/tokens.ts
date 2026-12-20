// The Pulse tokens, as the Foundations pages read them.
import tokens from '@cu/ui-kit/tokens.json'
import type { Theme } from '../../shell/theme'

export { tokens }

export interface Token {
  name: string
  /** One value for every theme, or one per theme. "{color-blue-500}" is a reference to another token. */
  value: string | Record<string, string>
  usage: string
}

/** The app's theme name → the theme id tokens.json uses. */
const THEME_ID: Record<Theme, string> = { light: 'light', dark: 'dark', 'pulse-light': 'light-new', 'pulse-dark': 'dark-new' }

/** What a token is set to in a theme, as written in tokens.json. */
export const valueIn = (token: Token, theme: Theme) => (typeof token.value === 'string' ? token.value : token.value[THEME_ID[theme]]) || 'not set in this theme'

export const cssVar = (name: string) => `var(--${name})`
