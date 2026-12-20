// Generates src/index.js, src/index.d.ts and src/props.json from the compiled kit.
//
// Pulse arrives as one compiled script with no source and no type definitions.
// This loads it once in a fake browser (jsdom), looks at what it exports, and writes:
//   - index.js    named exports, so `import { PulseButton } from '@cu/ui-kit'` works
//   - index.d.ts  loose TypeScript types: every export, every sub-component, every icon,
//                 and the prop names each component reads
//   - props.json  the same prop names and defaults, for Storybook and COMPONENTS.md
//
// The prop names are read from the compiled code, so they are real, but their types are
// not known: every prop is typed `any`. Treat this as a map, not as a contract.
import { JSDOM } from 'jsdom'
import { readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pkg = resolve(here, '..')
const require = createRequire(resolve(pkg, 'package.json'))

// ---------------------------------------------------------------- load the kit
const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  runScripts: 'outside-only',
  pretendToBeVisual: true,
  url: 'http://localhost/',
})
const w = dom.window
w.React = require('react')
w.ReactDOM = require('react-dom')
for (const name of ['TextEncoder', 'TextDecoder', 'structuredClone', 'fetch', 'Request', 'Response', 'Headers', 'AbortController', 'URL', 'URLSearchParams', 'Blob', 'queueMicrotask', 'performance', 'crypto', 'Intl', 'BroadcastChannel', 'MessageChannel']) {
  if (w[name] === undefined && globalThis[name] !== undefined) w[name] = globalThis[name]
}
w.matchMedia ??= () => ({ matches: false, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} })
w.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} }
w.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} }

const code = readFileSync(resolve(pkg, 'vendor/cu-ui-kit.js'), 'utf8')
  .replace(/^import .*$/m, '')
  .replace(/\nexport default window\.CuUiKit\s*$/, '')
w.eval(code)
const kit = w.CuUiKit
const names = Object.keys(kit).sort((a, b) => a.localeCompare(b))

// ---------------------------------------------------------------- helpers
const isIdent = (s) => /^[A-Za-z_$][\w$]*$/.test(s)
const key = (s) => (isIdent(s) ? s : JSON.stringify(s))
const REACT_INTERNAL = new Set(['$$typeof', 'render', 'displayName', 'type', 'compare', 'propTypes', 'defaultProps', 'contextTypes', 'childContextTypes', 'getDerivedStateFromProps', '_context', '_payload', '_init'])
const isReactObject = (v) => !!v && typeof v === 'object' && typeof v.$$typeof === 'symbol'
const isComponent = (name, v) => (typeof v === 'function' || isReactObject(v)) && /^[A-Z]/.test(name)
const subKeys = (v) => Object.keys(v).filter((k) => !REACT_INTERNAL.has(k))

/** The innermost function of memo(forwardRef(fn)). */
function innerFunction(v) {
  let cur = v
  for (let i = 0; i < 4 && cur; i++) {
    if (typeof cur === 'function') return cur
    cur = cur.type ?? cur.render
  }
  return null
}

/** Text between a bracket at `start` and its match (handles strings and nesting). */
function matchBracket(src, start) {
  const open = src[start]
  const close = { '(': ')', '{': '}', '[': ']' }[open]
  let depth = 0
  for (let i = start; i < src.length; i++) {
    const c = src[i]
    if (c === '"' || c === "'" || c === '`') {
      i++
      while (i < src.length && src[i] !== c) i += src[i] === '\\' ? 2 : 1
      continue
    }
    if (c === '(' || c === '{' || c === '[') depth++
    else if (c === ')' || c === '}' || c === ']') {
      depth--
      if (depth === 0) return c === close ? src.slice(start + 1, i) : null
    }
  }
  return null
}

function splitTopLevel(text) {
  const out = []
  let depth = 0
  let last = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c === '"' || c === "'" || c === '`') {
      i++
      while (i < text.length && text[i] !== c) i += text[i] === '\\' ? 2 : 1
      continue
    }
    if (c === '(' || c === '{' || c === '[') depth++
    else if (c === ')' || c === '}' || c === ']') depth--
    else if (c === ',' && depth === 0) {
      out.push(text.slice(last, i))
      last = i + 1
    }
  }
  out.push(text.slice(last))
  return out.map((s) => s.trim()).filter(Boolean)
}

function literal(text) {
  if (text === undefined) return undefined
  const t = text.trim()
  if (t === '!0') return true
  if (t === '!1') return false
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t)
  if (/^"[^"]*"$/.test(t) || /^'[^']*'$/.test(t)) return t.slice(1, -1)
  if (t === 'void 0' || t === 'undefined') return undefined
  return undefined // an identifier or expression: not readable from compiled code
}

/** Prop names (and readable defaults) from a destructuring pattern's inner text. */
function parsePattern(inner) {
  const props = []
  for (const entry of splitTopLevel(inner)) {
    if (entry.startsWith('...')) continue
    const m = entry.match(/^("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|[A-Za-z_$][\w$]*)\s*(?::\s*([A-Za-z_$][\w$]*|[{[]))?\s*(?:=\s*([\s\S]+))?$/)
    if (!m) continue
    const name = /^["']/.test(m[1]) ? m[1].slice(1, -1) : m[1]
    const def = m[2] === '{' || m[2] === '[' ? undefined : literal(m[3])
    props.push(def === undefined ? { name } : { name, default: def })
  }
  return props
}

/** Best effort: the props a component reads, from its compiled source. */
function readProps(fn) {
  const src = Function.prototype.toString.call(fn)
  const parenAt = src.indexOf('(')
  const arrowAt = src.indexOf('=>')
  let firstParam = null
  let bodyStart = 0
  if (parenAt !== -1 && (arrowAt === -1 || parenAt < arrowAt)) {
    const params = matchBracket(src, parenAt)
    if (params === null) return null
    firstParam = splitTopLevel(params)[0] ?? ''
    bodyStart = parenAt + params.length + 2
  } else if (arrowAt !== -1) {
    firstParam = src.slice(0, arrowAt).trim()
    bodyStart = arrowAt + 2
  }
  if (firstParam === null) return null
  if (firstParam.startsWith('{')) {
    const inner = matchBracket(firstParam, 0)
    return inner === null ? null : parsePattern(inner)
  }
  if (!isIdent(firstParam)) return null
  // `e=>{var t=e,{a:r,b:n}=t,…` (rest props compiled away) or `let{a:r}=e`
  const body = src.slice(bodyStart, bodyStart + 6000)
  const alias = body.match(new RegExp(`(?:var|let|const)\\s+([A-Za-z_$][\\w$]*)=${firstParam.replace(/\$/g, '\\$')},\\{`))
  if (alias) {
    const at = body.indexOf('{', alias.index + alias[0].length - 1)
    const inner = matchBracket(body, at)
    if (inner !== null && body.slice(at + inner.length + 2).startsWith('=' + alias[1])) return parsePattern(inner)
  }
  const direct = body.match(/(?:var|let|const)\s*\{/)
  if (direct) {
    const at = direct.index + direct[0].length - 1
    const inner = matchBracket(body, at)
    if (inner !== null && body.slice(at + inner.length + 2).startsWith('=' + firstParam)) return parsePattern(inner)
  }
  return null
}

// ---------------------------------------------------------------- describe
const propsByComponent = {}

function componentType(path, v) {
  const fn = innerFunction(v)
  let props = null
  try {
    props = fn ? readProps(fn) : null
  } catch {
    props = null
  }
  const subs = subKeys(v)
  let type = 'PulseComponent'
  if (props && props.length) {
    propsByComponent[path] = props
    type = `PulseComponent<{ ${props.map((p) => `${key(p.name)}?: any`).join('; ')} }>`
  } else if (fn) {
    propsByComponent[path] = []
  }
  if (!subs.length) return type
  const members = subs.map((k) => `${key(k)}: ${describe(`${path}.${k}`, k, v[k], 1)}`)
  return `${type} & { ${members.join('; ')} }`
}

function describe(path, name, v, depth) {
  if (v === null) return 'null'
  if (typeof v === 'string') return v.length <= 60 ? JSON.stringify(v) : 'string'
  if (typeof v === 'number' || typeof v === 'boolean') return String(v)
  if (isComponent(name, v)) return componentType(path, v)
  if (typeof v === 'function') return '(...args: any[]) => any'
  if (Array.isArray(v)) return 'readonly any[]'
  if (typeof v === 'object') {
    const keys = subKeys(v)
    if (depth >= 4 || keys.length === 0) return 'any'
    return `{ ${keys.map((k) => `readonly ${key(k)}: ${describe(`${path}.${k}`, k, v[k], depth + 1)}`).join('; ')} }`
  }
  return 'any'
}

// ---------------------------------------------------------------- write
const exportable = names.filter(isIdent)

const js = `// GENERATED by scripts/build-exports.mjs — do not edit.
// Pulse (@cu/ui-kit): every export of the compiled kit, by name.
import CuUiKit from '../vendor/cu-ui-kit.js'

export default CuUiKit

export const {
${exportable.map((n) => `  ${n},`).join('\n')}
} = CuUiKit
`

const iconNames = Object.keys(kit.Icons).sort((a, b) => a.localeCompare(b))
const dts = [
  '// GENERATED by scripts/build-exports.mjs — do not edit.',
  '//',
  '// Loose types for the compiled Pulse kit. The export names, sub-components, icon names',
  '// and prop names are real (read from the compiled code). Prop TYPES are not known, so',
  '// every prop is `any`. See COMPONENTS.md for how each component is used in this app.',
  "import type { ComponentType, SVGProps } from 'react'",
  '',
  '/** A Pulse component. Known prop names are listed; any other prop is also accepted. */',
  'export type PulseComponent<P = {}> = ComponentType<P & { children?: any; className?: string; [prop: string]: any }>',
  '/** A Pulse icon: an SVG component. Pass it as a value, e.g. `leftIcon={Icons.Plus}`. */',
  'export type PulseIcon = ComponentType<SVGProps<SVGSVGElement> & { [prop: string]: any }>',
  '',
  'export type PulseIconName =',
  ...iconNames.map((n) => `  | ${JSON.stringify(n)}`),
  '',
  ...exportable.map((n) =>
    n === 'Icons'
      ? 'export declare const Icons: Record<PulseIconName, PulseIcon>'
      : `export declare const ${n}: ${describe(n, n, kit[n], 1)}`,
  ),
  '',
  'declare const CuUiKit: {',
  ...exportable.map((n) => `  ${n}: typeof ${n}`),
  '}',
  'export default CuUiKit',
  '',
].join('\n')

writeFileSync(resolve(pkg, 'src/index.js'), js)
writeFileSync(resolve(pkg, 'src/index.d.ts'), dts)
writeFileSync(
  resolve(pkg, 'src/props.json'),
  JSON.stringify({ exports: exportable, icons: iconNames, props: propsByComponent }, null, 1) + '\n',
)

const withProps = Object.values(propsByComponent).filter((p) => p.length).length
console.log(`${exportable.length} exports, ${iconNames.length} icons, prop names read for ${withProps} of ${Object.keys(propsByComponent).length} components`)
dom.window.close()
