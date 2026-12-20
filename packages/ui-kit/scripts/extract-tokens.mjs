// Rebuilds tokens.json from the kit's own stylesheet (vendor/cu-ui-kit.css).
//
//   pnpm --filter @cu/ui-kit extract-tokens
//
// Why this exists: the design export ships a tokens.json, but about 110 of its values
// differ from what the compiled kit really uses (for example the whole slate palette).
// The kit's stylesheet is what the product renders with, so it is the source of truth.
// This script reads every token out of it, keeps the names, groups and usage notes of
// the export's file, and writes tokens.json.
//
// Run it only after replacing the kit in vendor/. It overwrites tokens.json, so any
// token you edited by hand is reset to the kit's value.
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const css = readFileSync(join(root, 'vendor/cu-ui-kit.css'), 'utf8')
const exported = JSON.parse(readFileSync(join(root, '../../reference/canvas-export/ds/pulse/tokens.json'), 'utf8'))

/** <html data-theme="…"> value → the theme id tokens.json uses. */
const THEMES = { light: 'light', dark: 'dark', 'pulse-light': 'light-new', 'pulse-dark': 'dark-new' }

// --- 1. Read every rule that defines tokens, and work out what <body> ends up with -------
//
// The kit defines tokens on "host" classes that sit on <body>, some of them only under a
// theme: `.primitive-color_moduleHost…` or `[data-theme=dark] .semantic-color_moduleHost…`.
// A few more sit on <html>: `:root` and `[data-theme="light"]`. <body> wins over <html>,
// and among rules on the same element the more specific one wins, then the later one.

const rules = []
for (const [, selectorList, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
  const declarations = [...body.matchAll(/(?:^|;)\s*--([\w-]+)\s*:\s*([^;]+)/g)].map(([, name, value]) => [name, value.trim()])
  if (!declarations.length) continue
  for (const raw of selectorList.replace(/\/\*.*?\*\//gs, '').split(',')) {
    const selector = raw.trim()
    let match
    if ((match = selector.match(/^\.[\w-]+_moduleHost[\w-]*$/))) rules.push({ on: 'body', theme: null, weight: 1, declarations })
    else if ((match = selector.match(/^\[data-theme="?([\w-]+)"?\] \.[\w-]+_moduleHost[\w-]*$/))) rules.push({ on: 'body', theme: match[1], weight: 2, declarations })
    else if (selector === ':root') rules.push({ on: 'html', theme: null, weight: 1, declarations })
    else if ((match = selector.match(/^\[data-theme="?([\w-]+)"?\]$/))) rules.push({ on: 'html', theme: match[1], weight: 1, declarations })
  }
}

function valuesFor(theme) {
  const result = new Map()
  for (const element of ['html', 'body']) {
    const applying = rules.filter((rule) => rule.on === element && (rule.theme === null || rule.theme === theme))
    // Array.sort is stable, so equal weights keep their order in the stylesheet.
    applying.sort((a, b) => a.weight - b.weight)
    for (const rule of applying) for (const [name, value] of rule.declarations) result.set(name, value)
  }
  return result
}

const byTheme = Object.fromEntries(Object.keys(THEMES).map((theme) => [theme, valuesFor(theme)]))

/** "var(--color-blue-500)" → "{color-blue-500}", the way tokens.json writes a reference. */
const toAlias = (value) => value.replace(/var\(\s*--([\w-]+)\s*\)/g, '{$1}')

/** Follows references until a plain value is left. */
function resolve(theme, value, depth = 0) {
  if (depth > 20) return value
  return value.replace(/var\(\s*--([\w-]+)\s*\)/g, (whole, name) => {
    const next = byTheme[theme].get(name)
    return next === undefined ? whole : resolve(theme, next, depth + 1)
  })
}

// --- 2. Build the token lists -----------------------------------------------------------

const usage = new Map()
for (const group of ['color', 'spacing', 'radius', 'borderWidth', 'shadow']) for (const token of exported[group].tokens) usage.set(token.name, token.usage)

function tokensMatching(pattern, order) {
  const names = [...byTheme.light.keys()].filter((name) => pattern.test(name))
  // Names the export lists come first, in its order; tokens only the kit has follow.
  const position = new Map(order.map((name, index) => [name, index]))
  names.sort((a, b) => (position.get(a) ?? Infinity) - (position.get(b) ?? Infinity))
  return names.map((name) => {
    const values = Object.fromEntries(Object.entries(THEMES).map(([theme, id]) => [id, toAlias(byTheme[theme].get(name) ?? '')]))
    const distinct = new Set(Object.values(values))
    return { name, value: distinct.size === 1 ? [...distinct][0] : values, usage: usage.get(name) ?? '' }
  })
}

const orderOf = (group) => exported[group].tokens.map((token) => token.name)

const tokens = {
  name: exported.name,
  version: exported.version,
  meta: {
    source: 'Extracted from the compiled kit stylesheet (vendor/cu-ui-kit.css) by scripts/extract-tokens.mjs. Names, groups and usage notes come from the design export.',
  },
  color: { themes: exported.color.themes, tokens: tokensMatching(/^color-/, orderOf('color')) },
  type: {
    families: {
      default: byTheme.light.get('font-family-default'),
      heading: byTheme.light.get('font-family-heading'),
    },
    groups: exported.type.groups.map((group) => ({
      name: group.name,
      family: group.family,
      styles: group.styles.map((style) => {
        const variable = group.family === 'heading' ? `font-${style.name}` : `font-text-${style.name}`
        // The kit writes a style as one `font` shorthand: "normal 700 24px/30px <family>".
        const [, weight, size, lineHeight] = resolve('light', byTheme.light.get(variable)).match(/^normal\s+(\d+)\s+([\d.]+px)\/([\d.]+px)/)
        const letterSpacing = byTheme.light.get(`font-heading-font-letter-spacing-${style.name}`)
        return {
          name: style.name,
          fontSize: size,
          lineHeight,
          fontWeight: Number(weight),
          ...(letterSpacing ? { letterSpacing: resolve('light', letterSpacing) } : {}),
          usage: style.usage,
        }
      }),
    })),
  },
  spacing: { tokens: tokensMatching(/^spacing-space-/, orderOf('spacing')) },
  radius: { tokens: tokensMatching(/^border-radius-/, orderOf('radius')) },
  borderWidth: { tokens: tokensMatching(/^border-width-/, orderOf('borderWidth')) },
  shadow: { tokens: tokensMatching(/^shadow-/, orderOf('shadow')) },
}

writeFileSync(join(root, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n')

const count = (group) => tokens[group].tokens.length
console.log(
  `tokens.json: ${count('color')} colors, ${count('spacing')} spacing, ${count('radius')} radius, ${count('borderWidth')} border widths, ${count('shadow')} shadows, ` +
    `${tokens.type.groups.reduce((sum, group) => sum + group.styles.length, 0)} text styles`,
)
const dropped = [...usage.keys()].filter((name) => !byTheme.light.has(name))
if (dropped.length) console.log(`In the export's file but not in the kit, left out: ${dropped.join(', ')}`)
