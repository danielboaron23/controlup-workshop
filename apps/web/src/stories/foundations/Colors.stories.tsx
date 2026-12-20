import type { Meta, StoryObj } from '@storybook/react-vite'
import { useTheme } from '../../shell/theme'
import { Code, Page, Section } from '../story-ui'
import { cssVar, type Token, tokens, valueIn } from './tokens'

const colors = tokens.color.tokens as Token[]
/** Semantic tokens point at a primitive ("{color-blue-500}"). Primitives hold the raw color. */
const isSemantic = (token: Token) => typeof token.value !== 'string' || token.value.startsWith('{')

function Swatches({ list }: { list: Token[] }) {
  const theme = useTheme()
  return (
    <div className="sb-swatches">
      {list.map((token) => (
        <div className="sb-card sb-swatch" key={token.name} title={token.usage}>
          <div className="sb-swatch-color">
            <span style={{ background: cssVar(token.name) }} />
          </div>
          <div className="sb-swatch-text">
            <span className="sb-swatch-name">--{token.name}</span>
            <Code>{valueIn(token, theme)}</Code>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Groups tokens by the words after "color-": "color-fill-standard-primary" → "fill-standard". */
function groupBy(list: Token[], words: number) {
  const groups = new Map<string, Token[]>()
  for (const token of list) {
    const key = token.name.split('-').slice(1, 1 + words).join(' ')
    groups.set(key, [...(groups.get(key) ?? []), token])
  }
  return [...groups]
}

const ROLES: { prefix: string; title: string; note: string }[] = [
  { prefix: 'color-text-', title: 'Text', note: 'Text and icon colors. Default text is --color-text-standard-primary; supporting text is --color-text-standard-secondary.' },
  { prefix: 'color-fill-', title: 'Fill', note: 'Backgrounds. Surfaces (page, card, panel) are --color-fill-surface-*; the rest fill controls and statuses.' },
  { prefix: 'color-border-', title: 'Border', note: 'Lines and outlines. The usual divider is --color-border-neutral-secondary.' },
]

function Semantic() {
  const semantic = colors.filter(isSemantic)
  return (
    <Page
      title="Colors: semantic"
      lead="Use these in the product. Each one names a job (text, fill, border) and a meaning (standard, neutral, destructive…), and points at a different raw color in each theme. Switch the theme in the toolbar to see them change."
    >
      {ROLES.map((role) => (
        <Section key={role.prefix} title={role.title} note={role.note}>
          {groupBy(
            semantic.filter((token) => token.name.startsWith(role.prefix)),
            2,
          ).map(([group, list]) => (
            <div className="sb-stack sb-stretch" key={group}>
              <span className="sb-label">{group}</span>
              <Swatches list={list} />
            </div>
          ))}
        </Section>
      ))}
      <Section title="Other" note="Semantic tokens outside the three roles above.">
        <Swatches list={semantic.filter((token) => !ROLES.some((role) => token.name.startsWith(role.prefix)))} />
      </Section>
    </Page>
  )
}

function Primitives() {
  return (
    <Page
      title="Colors: primitives"
      lead="The raw palette. Semantic tokens point here. Do not use a primitive directly in a screen: it will not follow the theme."
    >
      {groupBy(
        colors.filter((token) => !isSemantic(token)),
        1,
      ).map(([group, list]) => (
        <Section key={group} title={group}>
          <Swatches list={list} />
        </Section>
      ))}
    </Page>
  )
}

const meta = { title: 'Foundations/Colors' } satisfies Meta
export default meta

export const SemanticColors: StoryObj = { name: 'Semantic', render: () => <Semantic /> }
export const PrimitiveColors: StoryObj = { name: 'Primitives', render: () => <Primitives /> }
